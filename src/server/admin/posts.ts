import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
	estimateReadingMinutes,
	type FaqEntry,
	type PostCategory,
	type SourceEntry,
} from '@/components/pages/blog/types';
import {
	type PostFormValues,
	postSchema,
} from '@/components/pages/dashboard/blog/schemas';
import { invalidateChatIndex } from '@/server/chat-index';
import { db } from '@/server/db';
import { renderMarkdown } from '@/server/markdown';
import { requireSession } from '@/server/session';

function toData(values: PostFormValues) {
	return {
		title: values.title,
		slug: values.slug,
		excerpt: values.excerpt || null,
		body: values.body,
		coverImage: values.coverImage || null,
		coverImageAlt: values.coverImageAlt || null,
		category: values.category,
		tags: values.tags,
		status: values.status,
		featured: values.featured,
		authorName: values.authorName,
		authorRole: values.authorRole || null,
		authorCredentials: values.authorCredentials || null,
		authorSameAs: values.authorSameAs,
		readingMinutes: estimateReadingMinutes(values.body),

		metaTitle: values.metaTitle || null,
		metaDescription: values.metaDescription || null,
		canonicalUrl: values.canonicalUrl || null,
		ogImage: values.ogImage || null,
		focusKeyword: values.focusKeyword || null,

		shortAnswer: values.shortAnswer || null,
		keyTakeaways: values.keyTakeaways,
		faqs: values.faqs as FaqEntry[],
		speakable: values.speakable,

		reviewedBy: values.reviewedBy || null,
		reviewedAt: values.reviewedAt ? new Date(values.reviewedAt) : null,
		sources: values.sources as SourceEntry[],
	};
}

export const getAdminPosts = createServerFn({ method: 'GET' }).handler(
	async () => {
		await requireSession();
		const rows = await db.post.findMany({
			orderBy: [{ createdAt: 'desc' }],
			select: {
				id: true,
				title: true,
				slug: true,
				category: true,
				status: true,
				featured: true,
				publishedAt: true,
				updatedAt: true,
				readingMinutes: true,
				views: true,
			},
		});

		return rows.map((row) => ({
			...row,
			publishedAt: row.publishedAt?.toISOString() ?? null,
			updatedAt: row.updatedAt.toISOString(),
		}));
	},
);

const ADMIN_PAGE_SIZE = 10;
const adminListSchema = z.object({
	page: z.number().int().min(1).max(1000).optional(),
	perPage: z.number().int().min(1).max(50).optional(),
	q: z.string().trim().max(100).optional(),
	status: z.enum(['draft', 'published']).optional(),
});

/** Paginated variant used by the blog list; the full list stays for category counts. */
export const getAdminPostsPage = createServerFn({ method: 'GET' })
	.validator((input: unknown) => adminListSchema.parse(input ?? {}))
	.handler(async ({ data }) => {
		await requireSession();
		const page = data.page ?? 1;
		const perPage = data.perPage ?? ADMIN_PAGE_SIZE;
		const term = data.q?.trim();
		const where = {
			...(term
				? {
						OR: [
							{ title: { contains: term, mode: 'insensitive' as const } },
							{ slug: { contains: term, mode: 'insensitive' as const } },
						],
					}
				: {}),
			...(data.status ? { status: data.status } : {}),
		};

		const [total, rows] = await Promise.all([
			db.post.count({ where }),
			db.post.findMany({
				where,
				orderBy: [{ createdAt: 'desc' }],
				skip: (page - 1) * perPage,
				take: perPage,
				select: {
					id: true,
					title: true,
					slug: true,
					category: true,
					status: true,
					featured: true,
					publishedAt: true,
					updatedAt: true,
					readingMinutes: true,
					views: true,
				},
			}),
		]);

		return {
			items: rows.map((row) => ({
				...row,
				publishedAt: row.publishedAt?.toISOString() ?? null,
				updatedAt: row.updatedAt.toISOString(),
			})),
			total,
			page,
			perPage,
			totalPages: Math.max(1, Math.ceil(total / perPage)),
		};
	});

const idSchema = z.object({ id: z.string().uuid() });

export const getAdminPost = createServerFn({ method: 'GET' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const post = await db.post.findUnique({ where: { id: data.id } });
		if (!post) return null;

		return {
			...post,
			publishedAt: post.publishedAt?.toISOString() ?? null,
			createdAt: post.createdAt.toISOString(),
			updatedAt: post.updatedAt.toISOString(),
			reviewedAt: post.reviewedAt?.toISOString().slice(0, 10) ?? '',
			faqs: (Array.isArray(post.faqs) ? post.faqs : []) as FaqEntry[],
			sources: (Array.isArray(post.sources)
				? post.sources
				: []) as SourceEntry[],
			category: post.category as PostCategory,
		};
	});

const createSchema = postSchema;
const updateSchema = postSchema.extend({ id: z.string().uuid() });

/** A slug must be unique across both live posts and retired aliases. */
async function slugIsTaken(
	slug: string,
	exceptPostId?: string,
): Promise<boolean> {
	const [post, alias] = await Promise.all([
		db.post.findFirst({
			where: { slug, ...(exceptPostId ? { id: { not: exceptPostId } } : {}) },
			select: { id: true },
		}),
		db.postSlugAlias.findUnique({ where: { slug }, select: { id: true } }),
	]);
	return Boolean(post || alias);
}

export const createPost = createServerFn({ method: 'POST' })
	.validator((input: unknown) => createSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		if (await slugIsTaken(data.slug)) {
			throw new Error(
				`The slug "${data.slug}" is already in use. Choose another.`,
			);
		}
		await db.post.create({
			data: {
				...toData(data),
				...(data.status === 'published' ? { publishedAt: new Date() } : {}),
			},
		});
		invalidateChatIndex();
		return { ok: true };
	});

export const updatePost = createServerFn({ method: 'POST' })
	.validator((input: unknown) => updateSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const { id, ...values } = data;
		const existing = await db.post.findUnique({
			where: { id },
			select: { slug: true, publishedAt: true },
		});
		if (!existing) throw new Error('Post not found');

		const slugChanged = values.slug !== existing.slug;
		if (slugChanged && (await slugIsTaken(values.slug, id))) {
			throw new Error(
				`The slug "${values.slug}" is already in use. Choose another.`,
			);
		}

		// Saving status from the editor must stamp the date too, otherwise the
		// article renders "Draft" in place of its published date.
		const firstPublish =
			values.status === 'published' && !existing.publishedAt
				? { publishedAt: new Date() }
				: {};

		// Published URLs must keep working: keep the old slug as a 301 alias.
		if (slugChanged && existing.publishedAt) {
			await db.postSlugAlias.upsert({
				where: { slug: existing.slug },
				create: { slug: existing.slug, postId: id },
				update: { postId: id },
			});
		}

		await db.post.update({
			where: { id },
			data: { ...toData(values), ...firstPublish },
		});
		invalidateChatIndex();
		return { ok: true };
	});

const statusSchema = z.object({
	id: z.string().uuid(),
	status: z.enum(['draft', 'published']),
});

export const setPostStatus = createServerFn({ method: 'POST' })
	.validator((input: unknown) => statusSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const post = await db.post.findUnique({ where: { id: data.id } });
		if (!post) throw new Error('Post not found');

		// Stamp publishedAt once, on first publish, and keep it stable.
		const publishedAt =
			data.status === 'published' && !post.publishedAt
				? new Date()
				: post.publishedAt;

		await db.post.update({
			where: { id: data.id },
			data: { status: data.status, publishedAt },
		});
		invalidateChatIndex();
		return { ok: true };
	});

const featuredSchema = z.object({
	id: z.string().uuid(),
	featured: z.boolean(),
});

export const setPostFeatured = createServerFn({ method: 'POST' })
	.validator((input: unknown) => featuredSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.post.update({
			where: { id: data.id },
			data: { featured: data.featured },
		});
		invalidateChatIndex();
		return { ok: true };
	});

export const deletePost = createServerFn({ method: 'POST' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.post.delete({ where: { id: data.id } });
		invalidateChatIndex();
		return { ok: true };
	});

/** Sanitized preview for the editor. HTML is produced here, never in the client. */
export const renderPostPreview = createServerFn({ method: 'POST' })
	.validator((input: unknown) =>
		z.object({ body: z.string().max(100_000) }).parse(input),
	)
	.handler(async ({ data }) => {
		await requireSession();
		return renderMarkdown(data.body);
	});
