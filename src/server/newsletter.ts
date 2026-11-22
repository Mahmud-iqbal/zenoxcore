import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { db } from '@/server/db';
import { sendSubscribeConfirmation } from '@/server/email';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';
import { requireSession } from '@/server/session';

const subscribeSchema = z.object({
	email: z.email(),
});

const tokenSchema = z.object({
	token: z.string().uuid(),
});

/** Add a newsletter subscriber. Re-subscribing is a no-op, not an error. */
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

		// Re-subscribing an active subscriber is a no-op: no new token, no email.
		if (existing && !existing.unsubscribedAt) {
			return { email, emailed: false };
		}

		// Always rotate the bearer token. A token that leaked once (an old email,
		// a browser history entry) must not remain valid across resubscribes.
		// upsert also removes the read-then-create race that could throw P2002.
		const unsubscribeToken = crypto.randomUUID();
		await db.subscriber.upsert({
			where: { email },
			create: { email, unsubscribeToken },
			update: { unsubscribedAt: null, unsubscribeToken },
		});

		// An email failure should not undo a successful subscription.
		const confirmation = await sendSubscribeConfirmation(
			email,
			unsubscribeToken,
		);
		if (!confirmation.ok) {
			console.warn(
				`[newsletter] confirmation email not sent to ${email}: ${confirmation.reason}`,
			);
		}

		return { email, emailed: confirmation.ok };
	});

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

/** All newsletter subscribers, newest first. Dashboard use only. */
export const getSubscribers = createServerFn({ method: 'GET' }).handler(
	async () => {
		await requireSession();
		// Never serialize unsubscribeToken: it is the sole bearer credential for
		// the unsubscribe links and must not reach the dashboard client.
		return db.subscriber.findMany({
			orderBy: { createdAt: 'desc' },
			select: {
				id: true,
				email: true,
				unsubscribedAt: true,
				createdAt: true,
			},
		});
	},
);
