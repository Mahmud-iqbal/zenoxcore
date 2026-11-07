import { createFileRoute } from '@tanstack/react-router';
import { ContactPage } from '@/components/pages/contact/page';
import { SITE_NAME, seo } from '@/lib/seo';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';

type ContactSearch = { service?: string };

export const Route = createFileRoute('/__public/contact')({
	validateSearch: (search: Record<string, unknown>): ContactSearch => {
		const service =
			typeof search.service === 'string' &&
			/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(search.service)
				? search.service
				: undefined;
		return service ? { service } : {};
	},
	loader: async ({ location }) => {
		const { service } = location.search as ContactSearch;
		if (!service) return null;

		const services = await listPublicServiceCategoriesFn();
		const selected = services.find((category) => category.slug === service);
		return selected ? { slug: selected.slug, name: selected.name } : null;
	},
	head: () =>
		seo({
			title: `Contact us | ${SITE_NAME}`,
			description:
				'Tell ZenoxCore about your project and we will reply with a clear next step.',
			path: '/contact',
		}),
	component: ContactPageRoute,
});

function ContactPageRoute() {
	const service = Route.useLoaderData();
	return <ContactPage service={service ?? undefined} />;
}
