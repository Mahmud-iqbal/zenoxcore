import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { ENQUIRY_STATUSES } from '@/lib/enquiries';
import { requireAdmin } from '@/server/auth';
import type { ContactEnquiry } from '@/server/enquiries/db';
import {
	deleteContactEnquiry,
	listContactEnquiries,
	updateContactEnquiryStatus,
} from '@/server/enquiries/db';
import { clampPage, runSafe } from '@/server/fn-utils';

export const listContactEnquiriesFn = createServerFn({ method: 'GET' })
	.validator(
		z.object({
			page: z.number().int().positive().optional(),
		}),
	)
	.handler(
		async ({
			data,
		}): Promise<{
			items: ContactEnquiry[];
			total: number;
			page: number;
			perPage: number;
			totalPages: number;
		}> => {
			await requireAdmin();
			return runSafe(() =>
				listContactEnquiries({ page: clampPage(data.page) }),
			);
		},
	);

export const updateContactEnquiryStatusFn = createServerFn({ method: 'POST' })
	.validator(
		z.object({
			id: z.number().int().positive(),
			status: z.enum(ENQUIRY_STATUSES),
		}),
	)
	.handler(async ({ data }): Promise<{ updated: boolean }> => {
		await requireAdmin();
		return runSafe(async () => ({
			updated: await updateContactEnquiryStatus(data.id, data.status),
		}));
	});

export const deleteContactEnquiryFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<{ deleted: boolean }> => {
		await requireAdmin();
		return runSafe(async () => ({
			deleted: await deleteContactEnquiry(data.id),
		}));
	});
