import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/pages/about')({
	head: () =>
		seo({
			title: `About page | Dashboard | ${SITE_NAME}`,
			description: 'Edit the content of the about page.',
			path: '/dashboard/pages/about',
			noindex: true,
		}),
	component: AboutPageRoute,
});

function AboutPageRoute() {
	return (
		<DashboardPlaceholder
			title='About page'
			description='About-page editing is not enabled. The public page content is maintained in the project source.'
		/>
	);
}
