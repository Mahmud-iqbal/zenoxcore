import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/pages/contact')({
	head: () =>
		seo({
			title: `Contact page | Dashboard | ${SITE_NAME}`,
			description: 'Edit the content of the contact page.',
			path: '/dashboard/pages/contact',
			noindex: true,
		}),
	component: ContactPageRoute,
});

function ContactPageRoute() {
	return (
		<DashboardPlaceholder
			title='Contact page'
			description='Contact-page editing is not enabled. Contact submissions are managed separately in Enquiries.'
		/>
	);
}
