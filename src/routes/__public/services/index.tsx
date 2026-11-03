import { createFileRoute } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-brand';
import { ServicesHero } from '@/components/pages/services/hero';
import { ServicesGrid } from '@/components/pages/services/tiles';
import { categories } from '@/data/services';
import { jsonLd, SITE_NAME, seo, serviceListSchema } from '@/lib/seo';

export const Route = createFileRoute('/__public/services/')({
	head: () => {
		const page = seo({
			title: `Services | ${SITE_NAME}`,
			description:
				'Explore ZenoxCore services: web development, custom software and SaaS, AI, automation, digital marketing, SEO, advertising, operations and consulting.',
			path: '/services',
		});

		return {
			...page,
			scripts: [jsonLd(serviceListSchema(categories))],
		};
	},
	component: Services,
});

function Services() {
	return (
		<div>
			<ServicesHero />
			<ServicesGrid />
			<CtaBand />
		</div>
	);
}
