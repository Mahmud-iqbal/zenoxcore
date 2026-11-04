import { createFileRoute } from '@tanstack/react-router';
import type { BlogListFilters } from '@/components/pages/dashboard/blog/post-list';
import { PostListPage } from '@/components/pages/dashboard/blog/post-list';
import { parseBlogStatus } from '@/lib/blog';
import { SITE_NAME, seo } from '@/lib/seo';
import {
	listAdminCategoriesFn,
	listAdminPostsFn,
} from '@/server/blog/functions';

type BlogListSearch = {
	status?: NonNullable<BlogListFilters['status']>;
	search?: string;
	category?: number;
	page?: number;
	sort?: 'views';
};

export const Route = createFileRoute('/dashboard/blog/')({
	validateSearch: (search: Record<string, unknown>): BlogListSearch => {
		const result: BlogListSearch = {};
		const status = parseBlogStatus(search.status);
		if (status) result.status = status;

		const term =
			typeof search.search === 'string'
				? search.search.trim().slice(0, 100)
				: '';
		if (term) result.search = term;

		const category = Number.parseInt(String(search.category ?? ''), 10);
		if (Number.isInteger(category) && category > 0) result.category = category;

		const page = Number.parseInt(String(search.page ?? ''), 10);
		if (Number.isInteger(page) && page > 1) result.page = page;

		if (search.sort === 'views') result.sort = 'views';

		return result;
	},
	loader: async ({ location }) => {
		const search = location.search as BlogListSearch;
		const [posts, categories] = await Promise.all([
			listAdminPostsFn({
				data: {
					status: search.status,
					search: search.search,
					category: search.category,
					page: search.page,
					sortByViews: search.sort === 'views',
				},
			}),
			listAdminCategoriesFn(),
		]);

		const filters: BlogListFilters = {
			status: search.status,
			search: search.search,
			category: search.category,
			page: search.page ?? 1,
			sortByViews: search.sort === 'views',
		};

		return { posts, categories, filters };
	},
	head: () =>
		seo({
			title: `Blog posts | Dashboard | ${SITE_NAME}`,
			description: 'Create, edit and publish ZenoxCore blog articles.',
			path: '/dashboard/blog',
			noindex: true,
		}),
	component: BlogListRoute,
});

function BlogListRoute() {
	const { posts, categories, filters } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<PostListPage posts={posts} categories={categories} filters={filters} />
		</div>
	);
}
