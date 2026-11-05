// src/server/blog/functions.ts
// Server-function boundary for the blog. Route loaders and admin components
// import these instead of touching the DB layer directly, so client-side
// navigations re-run the query on the server.
//
// Every handler is a public RPC endpoint: admin handlers guard the session
// in-handler (requireAdmin), untrusted params are clamped, and DB work runs
// through runSafe so driver details never reach the client.
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type {
	BlogCategory,
	BlogPostFull,
	BlogPostSummary,
	Paginated,
	UploadedBlogImage,
} from '@/lib/blog';
import {
	bulkIdsSchema,
	bulkStatusSchema,
	categoryInputSchema,
	categoryRenameSchema,
	parseBlogStatus,
	postInputSchema,
	postUpdateInputSchema,
	slugify,
} from '@/lib/blog';
import { renderMarkdown } from '@/lib/markdown';
import { getSessionFromRequest, requireAdmin } from '@/server/auth';
import {
	bulkDeletePosts,
	bulkUpdatePostStatus,
	createCategory,
	createPost,
	deleteCategory,
	deletePost,
	getAdjacentPosts,
	getAnyBySlug,
	getCategoryBySlug,
	getPostById,
	getPostImageSources,
	getPublishedBySlug,
	getSlugRedirectTarget,
	listAllPosts,
	listCategories,
	listCategoriesWithCounts,
	listPublicCategories,
	listPublishedByCategory,
	listPublishedForLlms,
	listPublishedPosts,
	listRecentPublished,
	listRelatedPosts,
	recordPostView,
	renameCategory,
	uniqueCategorySlug,
	uniqueSlug,
	updatePost,
} from '@/server/blog/db';
import { deletePostImages } from '@/server/blog/images';
import {
	BLOG_IMAGE_MIME_TYPES,
	MAX_BLOG_IMAGE_BYTES,
	uploadBlogImage,
} from '@/server/cloudinary';
import {
	clampId,
	clampPage,
	clampSearchTerm,
	runSafe,
} from '@/server/fn-utils';

/* ------------------------------- public --------------------------------- */

export const listPublishedPostsFn = createServerFn({ method: 'GET' })
	.validator((input: { page?: number }) => input)
	.handler(
		async ({ data }): Promise<Paginated<BlogPostSummary>> =>
			runSafe(() => listPublishedPosts({ page: clampPage(data.page) })),
	);

export const listPublicCategoriesFn = createServerFn({
	method: 'GET',
}).handler(
	async (): Promise<BlogCategory[]> => runSafe(() => listPublicCategories()),
);

export const getCategoryArchiveFn = createServerFn({ method: 'GET' })
	.validator((input: { slug: string; page?: number }) => input)
	.handler(
		async ({
			data,
		}): Promise<{
			category: BlogCategory;
			posts: Paginated<BlogPostSummary>;
		} | null> =>
			runSafe(async () => {
				const category = await getCategoryBySlug(
					clampSearchTerm(data.slug, 200),
				);
				if (!category) return null;
				return {
					category,
					posts: await listPublishedByCategory({
						categoryId: category.id,
						page: clampPage(data.page),
					}),
				};
			}),
	);

/** Table-of-contents entry extracted from a rendered H2. */
export type TocEntry = { id: string; text: string };

/** Pull H2 anchors (added by the markdown pipeline) for the article TOC. */
export function extractToc(html: string): TocEntry[] {
	const entries: TocEntry[] = [];
	for (const match of html.matchAll(/<h2\s+id="([^"]+)">([\s\S]*?)<\/h2>/g)) {
		const text = (match[2] ?? '')
			.replace(/<[^>]+>/g, '')
			.replace(/&amp;/g, '&')
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&quot;/g, '"')
			.replace(/&#39;/g, "'")
			.trim();
		if (match[1] && text) entries.push({ id: match[1], text });
	}
	return entries;
}

export type PublicPostResult =
	| {
			kind: 'post';
			post: Omit<BlogPostFull, 'contentMd'> & {
				html: string;
				toc: TocEntry[];
			};
			isPreview: boolean;
			relatedPosts: BlogPostSummary[];
			adjacent: {
				prev: BlogPostSummary | null;
				next: BlogPostSummary | null;
			};
	  }
	| { kind: 'redirect'; toSlug: string }
	| { kind: 'missing' };

/**
 * Public article fetch with admin preview and slug-rename redirects:
 * published posts render for everyone; drafts render only for admins (the
 * page then ships noindex); unknown slugs fall back to the redirect table.
 * Markdown is rendered and sanitized on the server — the client bundle never
 * receives the raw body.
 */
export const getPostForPublicHtmlFn = createServerFn({ method: 'GET' })
	.validator((input: { slug: string }) => input)
	.handler(
		async ({ data }): Promise<PublicPostResult> =>
			runSafe(async () => {
				const slug = clampSearchTerm(data.slug, 220);
				const published = await getPublishedBySlug(slug);
				const session = await getSessionFromRequest().catch(() => null);
				const isAdmin = session?.user.role === 'admin';

				if (published) {
					// Fire-and-forget view count; admin QA reads do not inflate it.
					if (!isAdmin) recordPostView(published.id);

					const relatedPosts = await listRelatedPosts({
						postId: published.id,
						categoryId: published.category?.id ?? null,
						tags: published.tags,
						limit: 3,
					});
					const adjacent = await getAdjacentPosts(published.id);
					const { contentMd, ...post } = published;
					const html = renderMarkdown(contentMd);
					return {
						kind: 'post' as const,
						post: { ...post, html, toc: extractToc(html) },
						isPreview: false,
						relatedPosts,
						adjacent,
					};
				}

				const existing = await getAnyBySlug(slug);
				if (existing?.status === 'draft' && isAdmin) {
					const { contentMd, ...post } = existing;
					const html = renderMarkdown(contentMd);
					return {
						kind: 'post' as const,
						post: { ...post, html, toc: extractToc(html) },
						isPreview: true,
						relatedPosts: [],
						adjacent: { prev: null, next: null },
					};
				}

				const toSlug = await getSlugRedirectTarget(slug);
				if (toSlug) return { kind: 'redirect' as const, toSlug };
				return { kind: 'missing' as const };
			}),
	);

/* ------------------------------- admin ---------------------------------- */

export const listAdminPostsFn = createServerFn({ method: 'GET' })
	.validator(
		(input: {
			status?: string;
			search?: string;
			category?: number;
			page?: number;
			sortByViews?: boolean;
		}) => input,
	)
	.handler(async ({ data }): Promise<Paginated<BlogPostSummary>> => {
		await requireAdmin();
		return runSafe(() =>
			listAllPosts({
				status: parseBlogStatus(data.status),
				search: clampSearchTerm(data.search),
				categoryId: data.category
					? clampId(data.category) || undefined
					: undefined,
				page: clampPage(data.page),
				perPage: 20,
				sortByViews: data.sortByViews === true,
			}),
		);
	});

export const listAdminCategoriesFn = createServerFn({
	method: 'GET',
}).handler(async (): Promise<BlogCategory[]> => {
	await requireAdmin();
	return runSafe(() => listCategories());
});

export const getAdminPostFn = createServerFn({ method: 'GET' })
	.validator((input: { id: number }) => input)
	.handler(async ({ data }): Promise<BlogPostFull | null> => {
		await requireAdmin();
		return runSafe(() => getPostById(clampId(data.id)));
	});

function readImageFile(data: FormData): File {
	const file = data.get('file');
	if (!(file instanceof File)) {
		throw new Error('Choose an image to upload.');
	}
	if (!(BLOG_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
		throw new Error(
			'Unsupported image type. Use JPEG, PNG, WebP, GIF or AVIF.',
		);
	}
	if (file.size === 0) {
		throw new Error('The selected image is empty.');
	}
	if (file.size > MAX_BLOG_IMAGE_BYTES) {
		throw new Error('Image must be 10 MB or smaller.');
	}
	return file;
}

export const uploadBlogImageFn = createServerFn({ method: 'POST' })
	.validator((data: FormData) => {
		if (!(data instanceof FormData)) {
			throw new Error('Expected a file upload.');
		}
		readImageFile(data);
		return data;
	})
	.handler(async ({ data }): Promise<UploadedBlogImage> => {
		await requireAdmin();
		const file = readImageFile(data);
		return runSafe(() => uploadBlogImage(file));
	});

export const createPostFn = createServerFn({ method: 'POST' })
	.validator(postInputSchema)
	.handler(async ({ data }): Promise<BlogPostFull> => {
		const session = await requireAdmin();
		const authorId = Number.parseInt(String(session.user.id), 10);
		const parsed = postInputSchema.parse(data);
		return runSafe(async () => {
			const slug = await uniqueSlug(
				slugify(parsed.slug || parsed.title) || 'post',
			);
			const created = await createPost({
				...parsed,
				slug,
				authorId: Number.isInteger(authorId) ? authorId : null,
				// Zod's optional text fields are `undefined` when omitted; the
				// insert layer expects explicit nulls.
				excerpt: parsed.excerpt ?? null,
				coverImageUrl: parsed.coverImageUrl ?? null,
				coverImageAlt: parsed.coverImageAlt ?? null,
				metaTitle: parsed.metaTitle ?? null,
				metaDescription: parsed.metaDescription ?? null,
				focusKeyword: parsed.focusKeyword ?? null,
				canonicalUrl: parsed.canonicalUrl ?? null,
				ogImageUrl: parsed.ogImageUrl ?? null,
				categoryId: parsed.categoryId ?? null,
			});
			if (!created) throw new Error('Could not create post');
			return created;
		});
	});

export const updatePostFn = createServerFn({ method: 'POST' })
	.validator(postUpdateInputSchema)
	.handler(async ({ data }): Promise<BlogPostFull> => {
		await requireAdmin();
		const parsed = postUpdateInputSchema.parse(data);
		const { id, ...fields } = parsed;
		return runSafe(async () => {
			const slug =
				fields.slug !== undefined
					? await uniqueSlug(slugify(fields.slug || fields.title) || 'post', id)
					: undefined;
			const updated = await updatePost(id, { ...fields, slug });
			if (!updated) throw new Error('Post not found');
			return updated;
		});
	});

export const setPostStatusFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive(), status: z.string() }))
	.handler(async ({ data }): Promise<BlogPostFull> => {
		await requireAdmin();
		const status = parseBlogStatus(data.status);
		if (!status) throw new Error('Invalid status');
		return runSafe(async () => {
			const updated = await updatePost(clampId(data.id), { status });
			if (!updated) throw new Error('Post not found');
			return updated;
		});
	});

export const deletePostFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<{ deleted: boolean }> => {
		await requireAdmin();
		const id = clampId(data.id);
		return runSafe(async () => {
			const sources = await getPostImageSources([id]);
			const deleted = await deletePost(id);
			if (deleted) {
				try {
					await deletePostImages(sources, [id]);
				} catch (error) {
					console.error('[blog] image cleanup failed:', error);
				}
			}
			return { deleted };
		});
	});

export const bulkSetPostStatusFn = createServerFn({ method: 'POST' })
	.validator(bulkStatusSchema)
	.handler(async ({ data }): Promise<{ updated: number }> => {
		await requireAdmin();
		const parsed = bulkStatusSchema.parse(data);
		return runSafe(() => bulkUpdatePostStatus(parsed.ids, parsed.status));
	});

export const bulkDeletePostsFn = createServerFn({ method: 'POST' })
	.validator(bulkIdsSchema)
	.handler(async ({ data }): Promise<{ deleted: number }> => {
		await requireAdmin();
		const parsed = bulkIdsSchema.parse(data);
		const ids = parsed.ids.map(clampId).filter((id) => id > 0);
		return runSafe(async () => {
			const sources = await getPostImageSources(ids);
			const result = await bulkDeletePosts(ids);
			if (result.deleted > 0) {
				try {
					await deletePostImages(sources, ids);
				} catch (error) {
					console.error('[blog] image cleanup failed:', error);
				}
			}
			return result;
		});
	});

export const createCategoryFn = createServerFn({ method: 'POST' })
	.validator(categoryInputSchema)
	.handler(async ({ data }): Promise<BlogCategory> => {
		await requireAdmin();
		const parsed = categoryInputSchema.parse(data);
		return runSafe(async () => {
			const slug = await uniqueCategorySlug(
				slugify(parsed.slug || parsed.name) || 'category',
			);
			const created = await createCategory({ name: parsed.name, slug });
			if (!created) throw new Error('Could not create category');
			return created;
		});
	});

export const renameCategoryFn = createServerFn({ method: 'POST' })
	.validator(categoryRenameSchema)
	.handler(async ({ data }): Promise<{ ok: true }> => {
		await requireAdmin();
		const parsed = categoryRenameSchema.parse(data);
		return runSafe(async () => {
			const result = await renameCategory(clampId(parsed.id), parsed.name);
			if (result === 'not-found') throw new Error('Category not found');
			return { ok: true as const };
		});
	});

export const deleteCategoryFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<{ deleted: boolean }> => {
		await requireAdmin();
		return runSafe(async () => ({
			deleted: await deleteCategory(clampId(data.id)),
		}));
	});

/* --------------------- feeds, sitemap and md mirrors -------------------- */

export const listSitemapDataFn = createServerFn({ method: 'GET' })
	.validator((input: { limit?: number }) => input)
	.handler(async ({ data }) => {
		const limit = Math.min(Math.max(data.limit ?? 100, 1), 200);
		return runSafe(async () => {
			const [posts, categories] = await Promise.all([
				listRecentPublished(limit),
				listCategoriesWithCounts(3),
			]);
			return { posts, categories };
		});
	});

export const listFeedPostsFn = createServerFn({ method: 'GET' })
	.validator((input: { limit?: number }) => input)
	.handler(async ({ data }) =>
		runSafe(() =>
			listPublishedPosts({
				page: 1,
				perPage: Math.min(Math.max(data.limit ?? 20, 1), 50),
				excludeNoindex: true,
			}),
		),
	);

export const listLlmsPostsFn = createServerFn({ method: 'GET' })
	.validator((input: { limit?: number }) => input)
	.handler(async ({ data }) =>
		runSafe(() =>
			listPublishedForLlms(Math.min(Math.max(data.limit ?? 50, 1), 100)),
		),
	);

export const getPublishedMarkdownFn = createServerFn({ method: 'GET' })
	.validator((input: { slug: string }) => input)
	.handler(async ({ data }) =>
		runSafe(async () => {
			const slug = clampSearchTerm(data.slug, 220);
			const post = await getPublishedBySlug(slug);
			if (post) return { kind: 'post' as const, post };
			const toSlug = await getSlugRedirectTarget(slug);
			if (toSlug) return { kind: 'redirect' as const, toSlug };
			return { kind: 'missing' as const };
		}),
	);

/* Re-exported for route-level typing without importing the DB module. */
export type { BlogCategory, BlogPostFull, BlogPostSummary };
