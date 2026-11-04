import { createFileRoute, notFound } from '@tanstack/react-router';
import { BlogPage } from '@/components/pages/blog/blog-page';
import {
	blogSchema,
	breadcrumbSchema,
	jsonLd,
	SITE_NAME,
	seo,
} from '@/lib/seo';
import {
	listPublicCategoriesFn,
	listPublishedPostsFn,
} from '@/server/blog/functions';

type BlogSearch = { page?: number };

export const Route = createFileRoute('/__public/blog/')({
	validateSearch: (search: Record<string, unknown>): BlogSearch => {
		const page = Number.parseInt(String(search.page ?? ''), 10);
		return Number.isInteger(page) && page > 1 ? { page } : {};
	},
	loader: async ({ location }) => {
		const search = location.search as BlogSearch;
		const [posts, categories] = await Promise.all([
			listPublishedPostsFn({ data: { page: search.page ?? 1 } }),
			listPublicCategoriesFn(),
		]);
		// An out-of-range ?page= is a bad URL, not an empty blog.
		if (search.page && posts.page !== search.page) throw notFound();
		return { posts, categories };
	},
	head: ({ loaderData }) => {
		const page = loaderData?.posts.page ?? 1;
		const totalPages = loaderData?.posts.totalPages ?? 1;
		const validPage = page > 1 && page <= totalPages;
		const path = validPage ? `/blog?page=${page}` : '/blog';
		const title = validPage
			? `Blog — Page ${page} | ${SITE_NAME}`
			: `Blog | ${SITE_NAME}`;
		const description =
			'Ideas, craft and practical notes on web development, software, AI, automation and growth from ZenoxCore.';

		const pageMeta = seo({ title, description, path });

		return {
			...pageMeta,
			scripts: [
				jsonLd(
					blogSchema({
						name: `${SITE_NAME} blog`,
						description,
						posts: (loaderData?.posts.items ?? []).map((post) => ({
							title: post.title,
							slug: post.slug,
							excerpt: post.excerpt,
							publishedAt: post.publishedAt,
						})),
					}),
				),
				jsonLd(
					breadcrumbSchema([
						{ name: 'Home', path: '/' },
						{ name: 'Blog', path: '/blog' },
					]),
				),
			],
		};
	},
	component: BlogRoute,
});

function BlogRoute() {
	const { posts, categories } = Route.useLoaderData();
	const { page = 1 } = Route.useSearch();
	return <BlogPage posts={posts} categories={categories} page={page} />;
}
