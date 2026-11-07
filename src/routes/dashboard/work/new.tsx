import { createFileRoute } from '@tanstack/react-router';
import { WorkEditorPage } from '@/components/pages/dashboard/work/work-editor';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/work/new')({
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
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<WorkEditorPage />
		</div>
	);
}
