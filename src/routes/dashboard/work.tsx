import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/work')({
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
	return (
		<DashboardPlaceholder
			title='Work'
			description='Manage the case studies and portfolio projects shown on the website.'
		/>
	);
}
