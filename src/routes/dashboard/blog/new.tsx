import { createFileRoute } from '@tanstack/react-router';
import { PostEditorPage } from '@/components/pages/dashboard/blog/post-editor';
import { SITE_NAME, seo } from '@/lib/seo';
import { listAdminCategoriesFn } from '@/server/blog/functions';
import { listServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/dashboard/blog/new')({
	loader: async () => {
		const [categories, serviceCategories] = await Promise.all([
			listAdminCategoriesFn(),
			listServiceCategoriesFn(),
		]);
		return { categories, serviceCategories };
	},
	head: () =>
		seo({
			title: `New post | Dashboard | ${SITE_NAME}`,
			description: 'Write a new ZenoxCore blog article.',
			path: '/dashboard/blog/new',
			noindex: true,
		}),
	component: NewPostRoute,
});

function NewPostRoute() {
	const { categories, serviceCategories } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<PostEditorPage
				categories={categories}
				serviceCategories={serviceCategories}
			/>
		</div>
	);
}
