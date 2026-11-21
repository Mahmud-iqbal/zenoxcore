import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '@/components/pages/contact/contact-page';
import { isServiceOption } from '@/data/contact';
import { breadcrumbSchema, localBusinessSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/contact')({
	validateSearch: (search: Record<string, unknown>): { service?: string } => {
		const service = isServiceOption(search.service)
			? search.service
			: undefined;
		return service ? { service } : {};
	},
	component: Contact,
	head: () =>
		pageSeo({
			title: 'Contact — ZenoxCore',
			description:
				'Tell ZenoxCore what you are building. Send a message or email info@zenoxcore.com and we will reply within one working day.',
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
	const { service } = Route.useSearch();
	return <ContactPage service={service} />;
}
