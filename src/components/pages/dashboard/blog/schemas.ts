import { z } from 'zod';
import {
	POST_CATEGORY_VALUES,
	POST_STATUS_VALUES,
} from '@/components/pages/blog/types';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const optionalUrl = z
	.string()
	.trim()
	.refine((value) => value === '' || /^https?:\/\//i.test(value), {
		message: 'Enter a valid URL starting with http:// or https://.',
	});

const lines = z
	.array(z.string())
	.transform((items) => items.map((item) => item.trim()).filter(Boolean));

export const postSchema = z.object({
	title: z.string().trim().min(2, 'Please enter a title.').max(140),
	slug: z
		.string()
		.trim()
		.min(2, 'Please enter a URL slug.')
		.max(160)
		.regex(SLUG_PATTERN, 'Use lowercase letters, numbers and single hyphens.'),
	excerpt: z.string().trim().max(300),
	body: z.string().trim().min(1, 'Write the article body.'),

	category: z.enum(POST_CATEGORY_VALUES, { message: 'Choose a category.' }),
	tags: lines.pipe(z.array(z.string().max(30)).max(6)),
	coverImage: optionalUrl,
	coverImageAlt: z.string().trim().max(160),
	status: z.enum(POST_STATUS_VALUES, { message: 'Choose a status.' }),
	featured: z.boolean(),

	authorName: z.string().trim().min(2).max(80),
	authorRole: z.string().trim().max(80),
	authorCredentials: z.string().trim().max(200),
	authorSameAs: lines.pipe(
		z.array(z.string().url('Enter full profile URLs.')).max(5),
	),

	// SEO
	metaTitle: z.string().trim().max(80),
	metaDescription: z.string().trim().max(200),
	canonicalUrl: optionalUrl,
	ogImage: optionalUrl,
	focusKeyword: z.string().trim().max(60),

	// AEO
	shortAnswer: z.string().trim().max(600),
	keyTakeaways: lines.pipe(z.array(z.string().max(200)).max(8)),
	faqs: z
		.array(
			z.object({ q: z.string().trim().min(3), a: z.string().trim().min(10) }),
		)
		.max(12),
	speakable: z.boolean(),

	// GEO
	reviewedBy: z.string().trim().max(80),
	reviewedAt: z.string().trim(),
	sources: z
		.array(
			z.object({
				title: z.string().trim().min(2),
				url: z.string().url('Enter a valid source URL.'),
			}),
		)
		.max(12),
});

export type PostFormValues = z.infer<typeof postSchema>;

export const emptyPostValues: PostFormValues = {
	title: '',
	slug: '',
	excerpt: '',
	body: '',
	category: 'development',
	tags: [],
	coverImage: '',
	coverImageAlt: '',
	status: 'draft',
	featured: false,
	authorName: 'ZenoxCore Editorial Staff',
	authorRole: '',
	authorCredentials: '',
	authorSameAs: [],
	metaTitle: '',
	metaDescription: '',
	canonicalUrl: '',
	ogImage: '',
	focusKeyword: '',
	shortAnswer: '',
	keyTakeaways: [],
	faqs: [],
	speakable: false,
	reviewedBy: '',
	reviewedAt: '',
	sources: [],
};
