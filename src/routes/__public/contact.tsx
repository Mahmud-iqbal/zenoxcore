import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '@/components/pages/contact/page';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/__public/contact')({
	head: () =>
		seo({
			title: `Contact us | ${SITE_NAME}`,
			description:
				'Tell ZenoxCore about your project and we will reply with a clear next step.',
			path: '/contact',
		}),
	component: ContactPage,
});
