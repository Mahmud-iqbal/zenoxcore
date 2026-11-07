import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/navigation')({
	head: () =>
		seo({
			title: `Navigation | Dashboard | ${SITE_NAME}`,
			description: 'Manage the header and footer links shown across the site.',
			path: '/dashboard/navigation',
			noindex: true,
		}),
	component: NavigationRoute,
});

function NavigationRoute() {
	return (
		<DashboardPlaceholder
			title='Navigation'
			description='Navigation editing is not enabled. Site links are maintained in the project source.'
		/>
	);
}
