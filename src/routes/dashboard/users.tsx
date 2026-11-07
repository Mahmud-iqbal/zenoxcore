import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/users')({
	head: () =>
		seo({
			title: `Users | Dashboard | ${SITE_NAME}`,
			description: 'Manage dashboard administrators and their access.',
			path: '/dashboard/users',
			noindex: true,
		}),
	component: UsersRoute,
});

function UsersRoute() {
	return (
		<DashboardPlaceholder
			title='Users'
			description='User administration is not enabled. Dashboard access continues to use the existing server-side admin authorization.'
		/>
	);
}
