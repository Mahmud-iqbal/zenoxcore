import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/settings')({
	head: () =>
		seo({
			title: `Settings | Dashboard | ${SITE_NAME}`,
			description: 'Manage site identity, contact details and defaults.',
			path: '/dashboard/settings',
			noindex: true,
		}),
	component: SettingsRoute,
});

function SettingsRoute() {
	return (
		<DashboardPlaceholder
			title='Settings'
			description='Dashboard-managed site settings are not enabled. Site identity and contact defaults are maintained in the project source.'
		/>
	);
}
