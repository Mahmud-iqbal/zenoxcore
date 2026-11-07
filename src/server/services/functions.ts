import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
	type ServiceCategoryRecord,
	serviceCategoryInputSchema,
	serviceCategoryUpdateSchema,
} from '@/lib/services';
import { requireAdmin } from '@/server/auth';
import { clampId, runSafe } from '@/server/fn-utils';
import {
	createServiceCategory,
	deleteServiceCategory,
	getServiceCategoryById,
	listServiceCategories,
	updateServiceCategory,
} from '@/server/services/db';

export const listPublicServiceCategoriesFn = createServerFn({
	method: 'GET',
}).handler(async (): Promise<ServiceCategoryRecord[]> => {
	return runSafe(() => listServiceCategories());
});

export const listServiceCategoriesFn = createServerFn({
	method: 'GET',
}).handler(async (): Promise<ServiceCategoryRecord[]> => {
	await requireAdmin();
	return runSafe(() => listServiceCategories());
});

export const getServiceCategoryFn = createServerFn({ method: 'GET' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<ServiceCategoryRecord | null> => {
		await requireAdmin();
		return runSafe(() => getServiceCategoryById(clampId(data.id)));
	});

export const createServiceCategoryFn = createServerFn({ method: 'POST' })
	.validator(serviceCategoryInputSchema)
	.handler(async ({ data }): Promise<ServiceCategoryRecord> => {
		await requireAdmin();
		const parsed = serviceCategoryInputSchema.parse(data);
		return runSafe(async () => {
			const created = await createServiceCategory(parsed);
			if (!created) throw new Error('Could not create service');
			return created;
		});
	});

export const updateServiceCategoryFn = createServerFn({ method: 'POST' })
	.validator(serviceCategoryUpdateSchema)
	.handler(async ({ data }): Promise<ServiceCategoryRecord> => {
		await requireAdmin();
		const { id, ...fields } = serviceCategoryUpdateSchema.parse(data);
		const result = await runSafe(() =>
			updateServiceCategory(clampId(id), fields),
		);
		if (result.reason === 'slug-immutable') {
			throw new Error('Service URL slugs cannot be changed after creation.');
		}
		if (!result.category) throw new Error('Service not found');
		return result.category;
	});

export const deleteServiceCategoryFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(
		async ({
			data,
		}): Promise<{
			deleted: boolean;
			reason?: 'last' | 'in-use';
		}> => {
			await requireAdmin();
			return runSafe(() => deleteServiceCategory(clampId(data.id)));
		},
	);
