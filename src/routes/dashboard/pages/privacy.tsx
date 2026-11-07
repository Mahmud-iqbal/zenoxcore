import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/pages/privacy')({
	head: () =>
		seo({
			title: `Privacy policy | Dashboard | ${SITE_NAME}`,
			description: 'Edit the privacy policy document.',
			path: '/dashboard/pages/privacy',
			noindex: true,
		}),
	component: PrivacyPageRoute,
});

function PrivacyPageRoute() {
	return (
		<DashboardPlaceholder
			title='Privacy policy'
			description='Legal pages are intentionally static. Update their content through the project source after appropriate review.'
		/>
	);
}
