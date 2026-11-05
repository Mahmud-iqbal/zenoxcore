// src/lib/blog.ts
// Client-safe blog domain types, validation schemas and pure helpers. Server
// modules re-use the same types so untyped DB values never leak into
// components.
import { z } from 'zod';

export const BLOG_STATUSES = ['draft', 'published', 'archived'] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export function parseBlogStatus(value: unknown): BlogStatus | undefined {
	return typeof value === 'string' &&
		(BLOG_STATUSES as readonly string[]).includes(value)
		? (value as BlogStatus)
		: undefined;
}

export const BLOG_STATUS_LABELS: Record<BlogStatus, string> = {
	draft: 'Draft',
	published: 'Published',
	archived: 'Archived',
};

/** One Q&A pair for the FAQ block (stored as JSONB). */
export type FaqItem = { q: string; a: string };

export type BlogCategory = {
	id: number;
	name: string;
	slug: string;
};

/** Card/listing projection — no markdown body shipped to the client. */
export type BlogPostSummary = {
	id: number;
	slug: string;
	title: string;
	excerpt: string | null;
	coverImageUrl: string | null;
	coverImageAlt: string | null;
	tags: string[];
	status: BlogStatus;
	category: { id: number; name: string; slug: string } | null;
	readingMinutes: number;
	viewCount: number;
	publishedAt: string | null;
	updatedAt: string;
};

/** Full post for the editor (admin) — raw markdown plus all SEO fields. */
export type BlogPostFull = BlogPostSummary & {
	contentMd: string;
	metaTitle: string | null;
	metaDescription: string | null;
	focusKeyword: string | null;
	seoKeywords: string[];
	canonicalUrl: string | null;
	ogImageUrl: string | null;
	noindex: boolean;
	keyTakeaways: string[];
	faq: FaqItem[];
	/** Column is `related_program_slugs`; Zenox's equivalent is services. */
	relatedServiceSlugs: string[];
	authorId: number | null;
	authorName: string | null;
	createdAt: string;
};

/** Result of uploading a blog image to Cloudinary. */
export type UploadedBlogImage = {
	url: string;
	publicId: string;
	width: number | null;
	height: number | null;
};

export type Paginated<T> = {
	items: T[];
	total: number;
	page: number;
	perPage: number;
	totalPages: number;
};

export const POSTS_PER_PAGE = 9;
/** Thin category archives stay out of the index until they earn it. */
export const CATEGORY_MIN_INDEX_POSTS = 3;

/* ------------------------------ helpers -------------------------------- */

export const MAX_META_TITLE = 60;
export const MAX_META_DESCRIPTION = 160;

/** Words/200 reading-time heuristic, minimum 1 minute. */
export function estimateReadingMinutes(markdown: string): number {
	const words = markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/[#*_>`~[\]()!-]/g, ' ')
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
}

/** Derives an excerpt from raw markdown when the editor leaves it blank. */
export function deriveExcerpt(markdown: string): string | null {
	const text = markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[#*_>`~]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (!text) return null;
	return text.length <= MAX_META_DESCRIPTION
		? text
		: `${text.slice(0, MAX_META_DESCRIPTION - 1).trimEnd()}…`;
}

/** URL-safe slug from arbitrary title text. */
export function slugify(input: string): string {
	return input
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 200);
}

export type SeoCheckLevel = 'good' | 'warn' | 'bad';
export type SeoCheck = { label: string; level: SeoCheckLevel };

/** Editor checklist — mirrors the rules the public head() applies. */
export function seoChecks(post: {
	title: string;
	slug: string;
	excerpt: string | null;
	metaTitle: string | null;
	metaDescription: string | null;
	focusKeyword: string | null;
	coverImageUrl: string | null;
	coverImageAlt: string | null;
	keyTakeaways: string[];
	faq: FaqItem[];
}): SeoCheck[] {
	const effectiveTitle = (post.metaTitle || post.title || '').toLowerCase();
	const kw = (post.focusKeyword ?? '').toLowerCase().trim();
	const desc = post.metaDescription ?? post.excerpt ?? '';

	const checks: SeoCheck[] = [
		{
			label:
				effectiveTitle.length > 0 && effectiveTitle.length <= MAX_META_TITLE
					? `SEO title length OK (${effectiveTitle.length}/60)`
					: `SEO title should be 1–60 chars (now ${effectiveTitle.length})`,
			level:
				effectiveTitle.length === 0 || effectiveTitle.length > MAX_META_TITLE
					? 'bad'
					: 'good',
		},
		{
			label: desc.length
				? `Meta description length ${desc.length}/160`
				: 'Add a meta description or excerpt',
			level:
				desc.length >= 50 && desc.length <= MAX_META_DESCRIPTION
					? 'good'
					: desc.length === 0
						? 'bad'
						: 'warn',
		},
	];

	if (kw) {
		checks.push({
			label: effectiveTitle.includes(kw)
				? 'Focus keyword found in SEO title'
				: 'Focus keyword missing from SEO title',
			level: effectiveTitle.includes(kw) ? 'good' : 'warn',
		});
		checks.push({
			label: post.slug.includes(kw.replace(/\s+/g, '-'))
				? 'Focus keyword found in slug'
				: 'Focus keyword missing from slug',
			level: post.slug.includes(kw.replace(/\s+/g, '-')) ? 'good' : 'warn',
		});
	} else {
		checks.push({ label: 'Set a focus keyword', level: 'warn' });
	}

	checks.push(
		post.coverImageUrl
			? post.coverImageAlt
				? { label: 'Cover image has alt text', level: 'good' }
				: { label: 'Cover image is missing alt text', level: 'bad' }
			: { label: 'No cover image set', level: 'warn' },
	);
	checks.push(
		post.keyTakeaways.length >= 3
			? {
					label: `${post.keyTakeaways.length} key takeaways (AIO)`,
					level: 'good',
				}
			: { label: 'Add 3–6 key takeaways for AI extraction', level: 'warn' },
	);
	checks.push(
		post.faq.length > 0
			? { label: `${post.faq.length} FAQ pairs (AIO)`, level: 'good' }
			: { label: 'Consider adding FAQ Q&As for answer engines', level: 'warn' },
	);

	return checks;
}

/* ----------------------------- validation ------------------------------ */

const optionalText = (max: number) =>
	z.preprocess(
		(value) => (typeof value === 'string' ? value.trim() : value),
		z.string().max(max).nullish(),
	);

const optionalHttpUrl = z.preprocess(
	(value) => (typeof value === 'string' ? value.trim() : value),
	z
		.string()
		.max(2048)
		.refine(
			(value) => !value || /^https?:\/\/\S+$/i.test(value),
			'Must be a valid http(s) URL',
		)
		.nullish(),
);

const textList = (maxItems: number, maxLength: number) =>
	z.array(z.string().trim().min(1).max(maxLength)).max(maxItems).default([]);

const postFieldsSchema = z.object({
	slug: z.string().trim().max(220).optional(),
	title: z.string().trim().min(1, 'Title is required.').max(200),
	excerpt: optionalText(400),
	contentMd: z.string().max(400_000).default(''),
	coverImageUrl: optionalHttpUrl,
	coverImageAlt: optionalText(300),
	metaTitle: optionalText(200),
	metaDescription: optionalText(400),
	focusKeyword: optionalText(120),
	seoKeywords: textList(15, 120),
	canonicalUrl: optionalHttpUrl,
	ogImageUrl: optionalHttpUrl,
	noindex: z.boolean().default(false),
	keyTakeaways: textList(8, 300),
	faq: z
		.array(
			z.object({
				q: z.string().trim().min(1).max(300),
				a: z.string().trim().min(1).max(2000),
			}),
		)
		.max(20)
		.default([]),
	relatedServiceSlugs: textList(6, 120),
	tags: textList(12, 40),
	status: z.enum(BLOG_STATUSES).default('draft'),
	categoryId: z.number().int().positive().nullable().optional(),
});

function requireCoverAlt(
	value: { coverImageUrl?: string | null; coverImageAlt?: string | null },
	ctx: z.RefinementCtx,
) {
	if (value.coverImageUrl?.trim() && !value.coverImageAlt?.trim()) {
		ctx.addIssue({
			code: 'custom',
			path: ['coverImageAlt'],
			message: 'Cover image alt text is required.',
		});
	}
}

export const postInputSchema = postFieldsSchema.superRefine(requireCoverAlt);

export const postUpdateInputSchema = postFieldsSchema
	.extend({ id: z.number().int().positive() })
	.superRefine(requireCoverAlt);

export type PostInput = z.infer<typeof postInputSchema>;
export type PostUpdateInput = z.infer<typeof postUpdateInputSchema>;

export const categoryInputSchema = z.object({
	name: z.string().trim().min(1, 'Name is required.').max(80),
	slug: z.string().trim().max(120).optional(),
});

export const categoryRenameSchema = categoryInputSchema.extend({
	id: z.number().int().positive(),
});

export const bulkIdsSchema = z.object({
	ids: z.array(z.number().int().positive()).min(1).max(100),
});

export const bulkStatusSchema = bulkIdsSchema.extend({
	status: z.enum(BLOG_STATUSES),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
