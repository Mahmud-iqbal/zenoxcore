import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/pages/')({
	head: () =>
		seo({
			title: `Pages | Dashboard | ${SITE_NAME}`,
			description: 'Manage the content of the public pages.',
			path: '/dashboard/pages',
			noindex: true,
		}),
	component: PagesRoute,
});

function PagesRoute() {
	return (
		<DashboardPlaceholder
			title='Pages'
			description='Page-section editing is not enabled. Use the Blog, Work, and Services areas for the content they manage.'
		/>
	);
}
