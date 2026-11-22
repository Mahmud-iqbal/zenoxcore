import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { db } from '@/server/db';
import { sendActivationEmail, sendSubscribeConfirmation } from '@/server/email';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';
import { requireSession } from '@/server/session';

const subscribeSchema = z.object({
	email: z.email(),
});

const tokenSchema = z.object({
	token: z.string().uuid(),
});

/**
 * Start a subscription. The address is stored as pending and receives an
 * activation link; it is not added to the list until that link is followed.
 */
export const subscribe = createServerFn({ method: 'POST' })
	.validator((input: unknown) => subscribeSchema.parse(input))
	.handler(async ({ data }) => {
		if (!originAllowed()) throw new Error('Forbidden');
		const email = data.email.toLowerCase().trim();
		// Key on the connection-derived IP only. An attacker-controlled value here
		// (e.g. the email) would create unbounded live buckets in the limiter.
		if (rateLimited(`subscribe:${requestIp()}`, 5)) {
			throw new Error(
				'Too many subscription attempts. Please try again later.',
			);
		}
		const existing = await db.subscriber.findUnique({ where: { email } });

		// Already confirmed and still active: nothing to do.
		if (existing?.verifiedAt && !existing.unsubscribedAt) {
			return { email, emailed: false, pending: false };
		}

		// Rotate both tokens: an old activation/unsubscribe link must not stay
		// valid, and a fresh activation link is needed for a pending address.
		// upsert removes the read-then-create race that could throw P2002.
		const unsubscribeToken = crypto.randomUUID();
		const verificationToken = crypto.randomUUID();
		await db.subscriber.upsert({
			where: { email },
			create: { email, unsubscribeToken, verificationToken },
			update: {
				unsubscribedAt: null,
				verifiedAt: null,
				unsubscribeToken,
				verificationToken,
			},
		});

		// An email failure should not undo the pending subscription.
		const activation = await sendActivationEmail(email, verificationToken);
		if (!activation.ok) {
			console.warn(
				`[newsletter] activation email not sent to ${email}: ${activation.reason}`,
			);
		}

		return { email, emailed: activation.ok, pending: true };
	});

/**
 * Complete a double opt-in. The welcome email (with the unsubscribe link) is
 * only sent after the visitor proves control of the address.
 */
export const confirmSubscription = createServerFn({ method: 'POST' })
	.validator((input: unknown) => tokenSchema.parse(input))
	.handler(
		async ({
			data,
		}): Promise<{ ok: boolean; email: string | null; already: boolean }> => {
			if (rateLimited(`confirm:${requestIp()}`, 20)) {
				return { ok: false, email: null, already: false };
			}
			const subscriber = await db.subscriber.findUnique({
				where: { verificationToken: data.token },
			});
			if (!subscriber) return { ok: false, email: null, already: false };
			if (subscriber.verifiedAt) {
				return { ok: true, email: subscriber.email, already: true };
			}

			// Atomic claim so two clicks cannot send two welcome emails.
			const claimed = await db.subscriber.updateMany({
				where: { id: subscriber.id, verifiedAt: null },
				data: { verifiedAt: new Date(), unsubscribedAt: null },
			});
			if (claimed.count === 0) {
				return { ok: true, email: subscriber.email, already: true };
			}

			const welcome = await sendSubscribeConfirmation(
				subscriber.email,
				subscriber.unsubscribeToken,
			);
			if (!welcome.ok) {
				console.warn(
					`[newsletter] welcome email not sent to ${subscriber.email}: ${welcome.reason}`,
				);
			}
			return { ok: true, email: subscriber.email, already: false };
		},
	);

/** Look up a subscriber by the token in their email link. */
export const getSubscriberByToken = createServerFn({ method: 'POST' })
	.validator((input: unknown) => tokenSchema.parse(input))
	.handler(async ({ data }) => {
		if (rateLimited(`unsubscribe:${requestIp()}`, 20)) return null;
		return db.subscriber.findUnique({
			where: { unsubscribeToken: data.token },
			select: { email: true, unsubscribedAt: true },
		});
	});

/** Opt a subscriber out. Safe to call more than once. */
export const unsubscribe = createServerFn({ method: 'POST' })
	.validator((input: unknown) => tokenSchema.parse(input))
	.handler(async ({ data }) => {
		if (rateLimited(`unsubscribe:${requestIp()}`, 20)) {
			return { ok: false, email: null };
		}
		const subscriber = await db.subscriber.findUnique({
			where: { unsubscribeToken: data.token },
		});

		if (!subscriber) return { ok: false, email: null };

		if (!subscriber.unsubscribedAt) {
			await db.subscriber.update({
				where: { id: subscriber.id },
				data: { unsubscribedAt: new Date() },
			});
		}

		return { ok: true, email: subscriber.email };
	});

const SUBSCRIBER_FIELDS = {
	// Never serialize unsubscribeToken: it is the sole bearer credential for
	// the unsubscribe links and must not reach the dashboard client.
	id: true,
	email: true,
	verifiedAt: true,
	unsubscribedAt: true,
	createdAt: true,
} as const;

/** Recent subscribers for the dashboard overview. */
export const getSubscribers = createServerFn({ method: 'GET' }).handler(
	async () => {
		await requireSession();
		return db.subscriber.findMany({
			orderBy: { createdAt: 'desc' },
			take: 10,
			select: SUBSCRIBER_FIELDS,
		});
	},
);

const SUBSCRIBERS_PER_PAGE = 20;

/** Paginated subscribers for the full dashboard table. */
export const getSubscribersPage = createServerFn({ method: 'GET' })
	.validator((input: unknown) =>
		z
			.object({ page: z.number().int().min(1).max(500).optional() })
			.parse(input ?? {}),
	)
	.handler(async ({ data }) => {
		await requireSession();
		const page = data.page ?? 1;
		const [total, items] = await Promise.all([
			db.subscriber.count(),
			db.subscriber.findMany({
				orderBy: { createdAt: 'desc' },
				skip: (page - 1) * SUBSCRIBERS_PER_PAGE,
				take: SUBSCRIBERS_PER_PAGE,
				select: SUBSCRIBER_FIELDS,
			}),
		]);
		return {
			items,
			total,
			page,
			perPage: SUBSCRIBERS_PER_PAGE,
			totalPages: Math.max(1, Math.ceil(total / SUBSCRIBERS_PER_PAGE)),
		};
	});
