import { z } from 'zod';
import {
	categories as initialCategories,
	type ServiceCategory,
	type ServiceIconKey,
	serviceIcon,
	serviceIconKey,
} from '@/data/services';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text = (max: number) => z.string().trim().min(1).max(max);

export const serviceIconKeys = [
	'world',
	'code',
	'robot',
	'automation',
	'speakerphone',
	'search',
	'target',
	'sitemap',
	'compass',
	'chartLine',
	'lifebuoy',
] as const satisfies readonly ServiceIconKey[];

const serviceGroupSchema = z.object({
	title: z.string().trim().max(120).optional(),
	items: z.array(text(120)).min(1).max(100),
});

export const serviceCategoryInputSchema = z.object({
	slug: text(120).regex(
		slugPattern,
		'Slug must be lowercase words separated by hyphens',
	),
	name: text(160),
	iconKey: z.enum(serviceIconKeys),
	blurb: text(400),
	outcomes: z.array(text(240)).min(1).max(12),
	groups: z.array(serviceGroupSchema).min(1).max(20),
});

export const serviceCategoryUpdateSchema = serviceCategoryInputSchema.extend({
	id: z.number().int().positive(),
});

export type ServiceCategoryInput = z.infer<typeof serviceCategoryInputSchema>;
export type ServiceCategoryRecord = ServiceCategoryInput & {
	id: number;
	sortOrder: number;
	createdAt: string;
	updatedAt: string;
};

export function initialServiceCategoryInputs(): ServiceCategoryInput[] {
	return initialCategories.map((category) => ({
		slug: category.slug,
		name: category.name,
		iconKey: serviceIconKey(category.icon),
		blurb: category.blurb,
		outcomes: category.outcomes,
		groups: category.groups,
	}));
}

export function toServiceCategory(
	category: ServiceCategoryRecord,
): ServiceCategory {
	return {
		slug: category.slug,
		name: category.name,
		icon: serviceIcon(category.iconKey),
		blurb: category.blurb,
		outcomes: category.outcomes,
		groups: category.groups,
	};
}

export function flatServiceItems(category: ServiceCategoryInput) {
	return category.groups.flatMap((group) => group.items);
}
