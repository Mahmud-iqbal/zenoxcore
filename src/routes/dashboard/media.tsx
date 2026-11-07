import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/media')({
	head: () =>
		seo({
			title: `Media | Dashboard | ${SITE_NAME}`,
			description: 'Manage the images used across the website.',
			path: '/dashboard/media',
			noindex: true,
		}),
	component: MediaRoute,
});

function MediaRoute() {
	return (
		<DashboardPlaceholder
			title='Media'
			description='A shared media library is not enabled. Images are managed through the existing Blog and Work upload flows.'
		/>
	);
}
