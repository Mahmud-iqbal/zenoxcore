import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/services')({
	head: () =>
		seo({
			title: `Services | Dashboard | ${SITE_NAME}`,
			description: 'Manage the services shown on the website.',
			path: '/dashboard/services',
			noindex: true,
		}),
	component: ServicesRoute,
});

function ServicesRoute() {
	return (
		<DashboardPlaceholder
			title='Services'
			description='Manage service categories, groups and individual offerings.'
		/>
	);
}
