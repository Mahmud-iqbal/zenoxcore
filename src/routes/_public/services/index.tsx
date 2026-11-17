import { createFileRoute } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-band';
import { ServiceGrid } from '@/components/pages/services/service-grid';
import { categories } from '@/data/services';
import { breadcrumbSchema, itemListSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/services/')({
	component: Services,
	head: () =>
		pageSeo({
			title: 'Services — ZenoxCore',
			description:
				'Explore 11 ZenoxCore services: web development, custom software, AI, automation, digital marketing, SEO, advertising, consulting and support.',
			path: '/services',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Services', path: '/services' },
				]),
				itemListSchema(
					categories.map((category) => ({
						name: category.name,
						path: `/services/${category.slug}`,
						description: category.blurb,
					})),
				),
			],
		}),
});

function Services() {
	return (
		<>
			<ServiceGrid services={categories} />
			<CtaBand />
		</>
	);
}
