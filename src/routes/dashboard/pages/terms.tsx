import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/pages/terms')({
	head: () =>
		seo({
			title: `Terms of service | Dashboard | ${SITE_NAME}`,
			description: 'Edit the terms of service document.',
			path: '/dashboard/pages/terms',
			noindex: true,
		}),
	component: TermsPageRoute,
});

function TermsPageRoute() {
	return (
		<DashboardPlaceholder
			title='Terms of service'
			description='Legal pages are intentionally static. Update their content through the project source after appropriate review.'
		/>
	);
}
