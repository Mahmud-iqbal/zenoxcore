import { createFileRoute } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-brand';
import { ServicesHero } from '@/components/pages/services/hero';
import { ServicesGrid } from '@/components/pages/services/tiles';
import { jsonLd, SITE_NAME, seo, serviceListSchema } from '@/lib/seo';
import { toServiceCategory } from '@/lib/services';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/__public/services/')({
	loader: () => listPublicServiceCategoriesFn(),
	head: ({ loaderData }) => {
		const page = seo({
			title: `Services | ${SITE_NAME}`,
			description:
				'Explore ZenoxCore services: web development, custom software and SaaS, AI, automation, digital marketing, SEO, advertising, operations and consulting.',
			path: '/services',
		});

		return {
			...page,
			scripts: [jsonLd(serviceListSchema(loaderData ?? []))],
		};
	},
	component: Services,
});

function Services() {
	const serviceRecords = Route.useLoaderData();
	const categories = serviceRecords.map(toServiceCategory);
	return (
		<div>
			<ServicesHero categories={categories} />
			<ServicesGrid categories={categories} />
			<CtaBand />
		</div>
	);
}
