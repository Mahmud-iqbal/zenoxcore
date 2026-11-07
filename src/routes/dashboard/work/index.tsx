import { createFileRoute } from '@tanstack/react-router';
import { WorkListPage } from '@/components/pages/dashboard/work/work-list';
import { SITE_NAME, seo } from '@/lib/seo';
import { listWorkProjectsFn } from '@/server/work/functions';

export const Route = createFileRoute('/dashboard/work/')({
	loader: () => listWorkProjectsFn(),
	head: () =>
		seo({
			title: `Work | Dashboard | ${SITE_NAME}`,
			description: 'Manage the portfolio projects shown on the website.',
			path: '/dashboard/work',
			noindex: true,
		}),
	component: WorkRoute,
});

function WorkRoute() {
	const projects = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<WorkListPage projects={projects} />
		</div>
	);
}
