import { createFileRoute } from '@tanstack/react-router';
import { BlogIndex } from '@/components/pages/blog/blog-index';
import {
	POST_CATEGORY_VALUES,
	type PostCategory,
} from '@/components/pages/blog/types';
import { breadcrumbSchema, itemListSchema, pageSeo } from '@/lib/seo';
import {
	getFeaturedPost,
	getPostCategoryCounts,
	getPublishedPosts,
} from '@/server/posts';

type BlogSearch = {
	page?: number;
	category?: PostCategory;
	q?: string;
};

export const Route = createFileRoute('/_public/blog/')({
	validateSearch: (search: Record<string, unknown>): BlogSearch => {
		const rawPage = Number(search.page);
		const rawCategory = String(search.category ?? '');
		const rawQ = String(search.q ?? '')
			.trim()
			.slice(0, 100);
		return {
			...(Number.isInteger(rawPage) && rawPage > 0
				? { page: Math.min(rawPage, 500) }
				: {}),
			category: POST_CATEGORY_VALUES.includes(rawCategory as PostCategory)
				? (rawCategory as PostCategory)
				: undefined,
			q: rawQ || undefined,
		};
	},
	loaderDeps: ({ search }) => ({
		page: search.page ?? 1,
		category: search.category,
		q: search.q,
	}),
	loader: async ({ deps }) => {
		const showFeatured = deps.page === 1 && !deps.category && !deps.q;
		const featured = showFeatured ? await getFeaturedPost() : null;
		const posts = await getPublishedPosts({
			data: {
				page: deps.page,
				category: deps.category,
				q: deps.q,
				// The hero card already shows it — don't repeat it in the grid.
				...(featured ? { excludeSlug: featured.slug } : {}),
			},
		});
		return {
			posts,
			categories: await getPostCategoryCounts(),
			featured,
			query: { ...deps, page: deps.page },
		};
	},
	head: ({ loaderData }) =>
		pageSeo({
			title: 'Blog — ZenoxCore',
			description:
				'Short, practical writing on design, development, AI, automation and growth from the ZenoxCore studio.',
			path: '/blog',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Blog', path: '/blog' },
				]),
				itemListSchema(
					(loaderData?.posts.items ?? []).map((post) => ({
						name: post.title,
						path: `/blog/${post.slug}`,
						description: post.excerpt ?? undefined,
					})),
				),
			],
		}),
	component: BlogRoute,
});

function BlogRoute() {
	return <BlogIndex data={Route.useLoaderData()} />;
}
