import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '@/components/pages/contact/contact-page';
import { breadcrumbSchema, localBusinessSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/contact')({
	component: Contact,
	head: () =>
		pageSeo({
			title: 'Contact — ZenoxCore',
			description:
				'Tell ZenoxCore what you are building. Send a message or email hello@zenoxcore.com and we will reply within one working day.',
			path: '/contact',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Contact', path: '/contact' },
				]),
				localBusinessSchema(),
			],
		}),
});

function Contact() {
	return <ContactPage />;
}
