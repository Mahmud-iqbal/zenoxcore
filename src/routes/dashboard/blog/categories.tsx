import { createFileRoute } from '@tanstack/react-router';
import { CategoriesPage } from '@/components/pages/dashboard/blog/categories';
import { SITE_NAME, seo } from '@/lib/seo';
import { listAdminCategoriesFn } from '@/server/blog/functions';

export const Route = createFileRoute('/dashboard/blog/categories')({
	loader: async () => ({
		categories: await listAdminCategoriesFn(),
	}),
	head: () =>
		seo({
			title: `Blog categories | Dashboard | ${SITE_NAME}`,
			description: 'Manage ZenoxCore blog categories.',
			path: '/dashboard/blog/categories',
			noindex: true,
		}),
	component: CategoriesRoute,
});

function CategoriesRoute() {
	const { categories } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<CategoriesPage categories={categories} />
		</div>
	);
}
