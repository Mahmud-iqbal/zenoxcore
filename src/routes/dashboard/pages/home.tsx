import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/pages/home')({
	head: () =>
		seo({
			title: `Home page | Dashboard | ${SITE_NAME}`,
			description: 'Edit the content of the home page.',
			path: '/dashboard/pages/home',
			noindex: true,
		}),
	component: HomePageRoute,
});

function HomePageRoute() {
	return (
		<DashboardPlaceholder
			title='Home page'
			description='Homepage section editing is not enabled. The public homepage content is maintained in the project source.'
		/>
	);
}
