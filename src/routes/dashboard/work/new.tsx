import { createFileRoute } from '@tanstack/react-router';
import { WorkEditorPage } from '@/components/pages/dashboard/work/work-editor';
import { SITE_NAME, seo } from '@/lib/seo';
import { listServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/dashboard/work/new')({
	loader: () => listServiceCategoriesFn(),
	head: () =>
		seo({
			title: `New project | Dashboard | ${SITE_NAME}`,
			description: 'Add a portfolio project to the Work page.',
			path: '/dashboard/work/new',
			noindex: true,
		}),
	component: NewWorkRoute,
});

function NewWorkRoute() {
	const serviceCategories = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<WorkEditorPage serviceCategories={serviceCategories} />
		</div>
	);
}
