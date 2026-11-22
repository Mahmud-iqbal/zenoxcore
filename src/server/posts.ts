import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
	type PaginatedPosts,
	POST_CATEGORY_VALUES,
	type PostCategory,
	type PostDetail,
	type PostSummary,
	toFaqs,
	toSources,
} from '@/components/pages/blog/types';
import { db } from '@/server/db';
import { renderMarkdown } from '@/server/markdown';
import { rateLimited, requestIp, siteOriginAllowed } from '@/server/rate-limit';

export const POSTS_PER_PAGE = 15;

const SUMMARY_SELECT = {
	id: true,
	slug: true,
	title: true,
	excerpt: true,
	coverImage: true,
	coverImageAlt: true,
	category: true,
	tags: true,
	featured: true,
	readingMinutes: true,
	authorName: true,
	publishedAt: true,
	createdAt: true,
} as const;

type SummaryRow = {
	id: string;
	slug: string;
	title: string;
	excerpt: string | null;
	coverImage: string | null;
	coverImageAlt: string | null;
	category: string;
	tags: string[];
	featured: boolean;
	readingMinutes: number;
	authorName: string;
	publishedAt: Date | null;
	createdAt: Date;
};

function toSummary(row: SummaryRow): PostSummary {
	return {
		id: row.id,
		slug: row.slug,
		title: row.title,
		excerpt: row.excerpt,
		coverImage: row.coverImage,
		coverImageAlt: row.coverImageAlt,
		category: row.category as PostCategory,
		tags: row.tags,
		featured: row.featured,
		readingMinutes: row.readingMinutes,
		authorName: row.authorName,
		// A published post should always have a date. Fall back to creation time
		// so an incomplete row never renders "Draft" in the date slot.
		publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
	};
}

const listSchema = z.object({
	page: z.number().int().min(1).max(500).optional(),
	category: z.enum(POST_CATEGORY_VALUES).optional(),
	q: z.string().trim().max(100).optional(),
	/** The hero post on page 1 is rendered separately; skip it in the grid. */
	excludeSlug: z.string().trim().max(200).optional(),
});

export const getPublishedPosts = createServerFn({ method: 'GET' })
	.validator((input: unknown) => listSchema.parse(input))
	.handler(async ({ data }): Promise<PaginatedPosts> => {
		const page = data.page ?? 1;
		const term = data.q?.trim();
		const where = {
			status: 'published' as const,
			...(data.excludeSlug ? { slug: { not: data.excludeSlug } } : {}),
			...(data.category ? { category: data.category } : {}),
			...(term
				? {
						OR: [
							{ title: { contains: term, mode: 'insensitive' as const } },
							{ excerpt: { contains: term, mode: 'insensitive' as const } },
							{ tags: { hasSome: [term, term.toLowerCase()] } },
						],
					}
				: {}),
		};

		const [total, rows] = await Promise.all([
			db.post.count({ where }),
			db.post.findMany({
				where,
				orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
				skip: (page - 1) * POSTS_PER_PAGE,
				take: POSTS_PER_PAGE,
				select: SUMMARY_SELECT,
			}),
		]);

		return {
			items: rows.map((row) => toSummary(row as SummaryRow)),
			total,
			page,
			perPage: POSTS_PER_PAGE,
			totalPages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)),
		};
	});

export const getFeaturedPost = createServerFn({ method: 'GET' }).handler(
	async (): Promise<PostSummary | null> => {
		const row = await db.post.findFirst({
			where: { status: 'published', featured: true },
			orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
			select: SUMMARY_SELECT,
		});
		return row ? toSummary(row as SummaryRow) : null;
	},
);

/** Category chips for the index; only published posts are counted. */
export const getPostCategoryCounts = createServerFn({ method: 'GET' }).handler(
	async (): Promise<{ category: PostCategory; count: number }[]> => {
		const rows = await db.post.groupBy({
			by: ['category'],
			where: { status: 'published' },
			_count: { _all: true },
		});
		return rows.map((row) => ({
			category: row.category as PostCategory,
			count: row._count._all,
		}));
	},
);

const viewSchema = z.object({ id: z.string().uuid() });

/**
 * Increment the view counter without touching `@updatedAt`. Using raw SQL is
 * intentional: a normal `update()` would restamp the column and reorder posts.
 */
export const recordPostView = createServerFn({ method: 'POST' })
	.validator((input: unknown) => viewSchema.parse(input))
	.handler(async ({ data }) => {
		if (!siteOriginAllowed()) return { ok: false };
		if (rateLimited(`view:${requestIp()}`, 30)) return { ok: false };
		await db.$executeRaw`UPDATE "post" SET "views" = "views" + 1 WHERE "id" = ${data.id}`;
		return { ok: true };
	});

const slugSchema = z.object({ slug: z.string().trim().min(1) });

export const getPublishedPostBySlug = createServerFn({ method: 'GET' })
	.validator((input: unknown) => slugSchema.parse(input))
	.handler(
		async ({
			data,
		}): Promise<{
			post: PostDetail;
			related: PostSummary[];
			redirectTo?: string;
		} | null> => {
			let row = await db.post.findFirst({
				where: { slug: data.slug, status: 'published' },
			});
			let redirectTo: string | undefined;

			// A renamed published post keeps its old URL as an alias.
			if (!row) {
				const alias = await db.postSlugAlias.findUnique({
					where: { slug: data.slug },
					select: { postId: true },
				});
				if (!alias) return null;
				row = await db.post.findFirst({
					where: { id: alias.postId, status: 'published' },
				});
				if (!row) return null;
				redirectTo = row.slug;
			}

			// Rank related articles: same category counts most, then shared tags.
			const candidates = await db.post.findMany({
				where: { status: 'published', slug: { not: row.slug } },
				orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
				take: 60,
				select: SUMMARY_SELECT,
			});
			const scored = candidates
				.map((candidate) => ({
					candidate,
					score:
						(candidate.category === row.category ? 5 : 0) +
						candidate.tags.filter((tag) => row.tags.includes(tag)).length * 3,
				}))
				.filter((item) => item.score > 0)
				.sort((a, b) => b.score - a.score)
				.map((item) => item.candidate);

			// Fill remaining slots with the latest posts so the rail stays full.
			const seen = new Set(scored.map((item) => item.slug));
			const relatedRows = [
				...scored,
				...candidates.filter((item) => !seen.has(item.slug)),
			].slice(0, 6);

			const summary = toSummary(row as SummaryRow);
			const post: PostDetail = {
				...summary,
				bodyHtml: renderMarkdown(row.body),
				updatedAt: row.updatedAt.toISOString(),
				views: row.views,
				shortAnswer: row.shortAnswer,
				keyTakeaways: row.keyTakeaways,
				faqs: toFaqs(row.faqs),
				sources: toSources(row.sources),
				speakable: row.speakable,
				authorRole: row.authorRole,
				authorCredentials: row.authorCredentials,
				authorSameAs: row.authorSameAs,
				reviewedBy: row.reviewedBy,
				reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
				metaTitle: row.metaTitle,
				metaDescription: row.metaDescription,
				canonicalUrl: row.canonicalUrl,
				ogImage: row.ogImage,
				focusKeyword: row.focusKeyword,
			};

			return {
				post,
				related: relatedRows.map((item) => toSummary(item as SummaryRow)),
				...(redirectTo ? { redirectTo } : {}),
			};
		},
	);
