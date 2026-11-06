import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/enquiries')({
	head: () =>
		seo({
			title: `Enquiries | Dashboard | ${SITE_NAME}`,
			description: 'Review messages submitted through the contact form.',
			path: '/dashboard/enquiries',
			noindex: true,
		}),
	component: EnquiriesRoute,
});

function EnquiriesRoute() {
	return (
		<DashboardPlaceholder
			title='Enquiries'
			description='Review messages submitted through the contact form and track their status.'
		/>
	);
}
