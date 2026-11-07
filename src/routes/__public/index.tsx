import { createFileRoute } from '@tanstack/react-router';
import { Engagement } from '@/components/pages/home/engagement';
import { Faq } from '@/components/pages/home/faq';
import { FeaturedWork } from '@/components/pages/home/featured-work';
import { Hero } from '@/components/pages/home/hero';
import Newsletter from '@/components/pages/home/newsletter';
import { Principles } from '@/components/pages/home/principles';
import { Process } from '@/components/pages/home/process';
import ServiceMarquee from '@/components/pages/home/service-marquee';
import Services from '@/components/pages/home/services';
import { TechStack } from '@/components/pages/home/tech-stack';
import { faqs } from '@/data/home';
import {
	faqSchema,
	jsonLd,
	SITE_DESCRIPTION,
	SITE_NAME,
	SITE_SLOGAN,
	seo,
} from '@/lib/seo';
import { toServiceCategory } from '@/lib/services';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';
import { listPublicWorkProjectsFn } from '@/server/work/functions';

export const Route = createFileRoute('/__public/')({
	loader: async () => {
		const [serviceRecords, projects] = await Promise.all([
			listPublicServiceCategoriesFn(),
			listPublicWorkProjectsFn(),
		]);
		return { serviceRecords, projects };
	},
	head: () => {
		const page = seo({
			title: `${SITE_NAME} — ${SITE_SLOGAN}`,
			description: SITE_DESCRIPTION,
			path: '/',
		});

		return {
			...page,
			scripts: [jsonLd(faqSchema(faqs))],
		};
	},
	component: Home,
});

function Home() {
	const { serviceRecords, projects } = Route.useLoaderData();
	const categories = serviceRecords.map(toServiceCategory);
	return (
		<>
			<Hero />
			<ServiceMarquee categories={categories} />
			<Services categories={categories} />
			<FeaturedWork projects={projects} />
			<Process />
			<Principles />
			<Engagement />
			<TechStack />
			<Faq />
			<Newsletter />
		</>
	);
}
