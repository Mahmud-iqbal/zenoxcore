import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { CategoryPage } from '@/components/pages/blog/category-page';
import { buttonVariants } from '@/components/ui/button';
import { CATEGORY_MIN_INDEX_POSTS } from '@/lib/blog';
import { breadcrumbSchema, jsonLd, SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { getCategoryArchiveFn } from '@/server/blog/functions';

type ArchiveSearch = { page?: number };

export const Route = createFileRoute('/__public/blog/category/$slug')({
	validateSearch: (search: Record<string, unknown>): ArchiveSearch => {
		const page = Number.parseInt(String(search.page ?? ''), 10);
		return Number.isInteger(page) && page > 1 ? { page } : {};
	},
	loader: async ({ params, location }) => {
		const search = location.search as ArchiveSearch;
		const result = await getCategoryArchiveFn({
			data: { slug: params.slug, page: search.page ?? 1 },
		});
		if (!result) throw notFound();
		// An out-of-range page is a bad URL, not an empty archive.
		if (search.page && result.posts.page !== search.page) throw notFound();
		return result;
	},
	head: ({ loaderData }) => {
		if (!loaderData) {
			return seo({
				title: `Category not found | ${SITE_NAME}`,
				description: 'That blog category does not exist or has moved.',
				path: '/blog',
				noindex: true,
			});
		}

		const { category, posts } = loaderData;
		const page = posts.page;
		const path =
			page > 1
				? `/blog/category/${category.slug}?page=${page}`
				: `/blog/category/${category.slug}`;
		const description = `Articles on ${category.name.toLowerCase()} from the ZenoxCore team — practical notes on building, shipping and growing digital products.`;
		const pageMeta = seo({
			title:
				page > 1
					? `${category.name} — Blog (page ${page}) | ${SITE_NAME}`
					: `${category.name} — Blog | ${SITE_NAME}`,
			description,
			path,
			// Thin archives earn their way into the index; until then, keep
			// crawlers from treating near-empty collections as real pages.
			noindex: posts.total < CATEGORY_MIN_INDEX_POSTS,
		});

		return {
			...pageMeta,
			scripts: [
				jsonLd(
					breadcrumbSchema([
						{ name: 'Home', path: '/' },
						{ name: 'Blog', path: '/blog' },
						{
							name: category.name,
							path: `/blog/category/${category.slug}`,
						},
					]),
				),
			],
		};
	},
	component: CategoryRoute,
	notFoundComponent: CategoryNotFound,
});

function CategoryRoute() {
	const { category, posts } = Route.useLoaderData();
	const { page = 1 } = Route.useSearch();
	return <CategoryPage category={category} posts={posts} page={page} />;
}

function CategoryNotFound() {
	return (
		<div className='container mx-auto max-w-xl px-4 py-28 text-center'>
			<h1 className='text-3xl font-semibold tracking-tight'>
				Category not found
			</h1>
			<p className='mt-3 text-muted-foreground'>
				This collection does not exist or has moved.
			</p>
			<Link to='/blog' className={cn(buttonVariants(), 'mt-8')}>
				Back to the blog
			</Link>
		</div>
	);
}
