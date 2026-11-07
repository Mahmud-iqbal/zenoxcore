import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
	type NewsletterSubscription,
	newsletterSchema,
} from '@/lib/newsletter';
import { requireAdmin } from '@/server/auth';
import { clampPage, runSafe } from '@/server/fn-utils';
import {
	deleteNewsletterSubscriber,
	listNewsletterSubscribers,
	type NewsletterSubscriber,
	setNewsletterSubscriberStatus,
	subscribeToNewsletter,
} from '@/server/newsletter/db';

export const subscribeToNewsletterFn = createServerFn({ method: 'POST' })
	.validator(newsletterSchema)
	.handler(async ({ data }): Promise<{ ok: true }> => {
		const parsed: NewsletterSubscription = newsletterSchema.parse(data);
		return runSafe(async () => {
			await subscribeToNewsletter(parsed);
			return { ok: true };
		});
	});

export const listNewsletterSubscribersFn = createServerFn({
	method: 'GET',
})
	.validator(z.object({ page: z.number().int().positive().optional() }))
	.handler(
		async ({
			data,
		}): Promise<{
			items: NewsletterSubscriber[];
			total: number;
			page: number;
			perPage: number;
			totalPages: number;
		}> => {
			await requireAdmin();
			return runSafe(() =>
				listNewsletterSubscribers({ page: clampPage(data.page) }),
			);
		},
	);

export const setNewsletterSubscriberStatusFn = createServerFn({
	method: 'POST',
})
	.validator(
		z.object({
			id: z.number().int().positive(),
			status: z.literal('unsubscribed'),
		}),
	)
	.handler(async ({ data }): Promise<{ updated: boolean }> => {
		await requireAdmin();
		return runSafe(async () => ({
			updated: await setNewsletterSubscriberStatus(data.id, data.status),
		}));
	});

export const deleteNewsletterSubscriberFn = createServerFn({
	method: 'POST',
})
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<{ deleted: boolean }> => {
		await requireAdmin();
		return runSafe(async () => ({
			deleted: await deleteNewsletterSubscriber(data.id),
		}));
	});
