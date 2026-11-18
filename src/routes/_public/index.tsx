import { createFileRoute } from '@tanstack/react-router';
import { CTA } from '@/components/pages/home/cta';
import { Engagement } from '@/components/pages/home/engagement';
import { Faq } from '@/components/pages/home/faq';
import { Hero } from '@/components/pages/home/hero';
import { Newsletter } from '@/components/pages/home/newsletter';
import { Process } from '@/components/pages/home/process';
import { Services } from '@/components/pages/home/services';
import { Stats } from '@/components/pages/home/stats';
import { Tech } from '@/components/pages/home/tech';
import { Testimonials } from '@/components/pages/home/testimonials';
import { Values } from '@/components/pages/home/values';
import { Work } from '@/components/pages/home/work';
import { homeFaqs } from '@/data/faq';
import { categories } from '@/data/services';
import { projects } from '@/data/work';
import {
	faqPageSchema,
	itemListSchema,
	localBusinessSchema,
	organizationSchema,
	pageSeo,
	websiteSchema,
} from '@/lib/seo';

export const Route = createFileRoute('/_public/')({
	component: Home,
	head: () =>
		pageSeo({
			title: 'ZenoxCore — Complete Digital Solutions at the Core',
			description:
				'ZenoxCore is a digital agency for web development, custom software, AI, automation and digital marketing. Strategy, design and engineering from one team.',
			path: '/',
			schema: [
				websiteSchema(),
				organizationSchema(),
				localBusinessSchema(),
				itemListSchema(
					categories.map((category) => ({
						name: category.name,
						path: `/services/${category.slug}`,
						description: category.blurb,
					})),
				),
				itemListSchema(
					projects.map((project) => ({
						name: `${project.client} — ${project.title}`,
						path: `/work/${project.slug}`,
						description: project.summary,
					})),
				),
				faqPageSchema(homeFaqs),
			],
		}),
});

function Home() {
	return (
		<main>
			<Hero />
			<Tech />
			<Services />
			<Stats />
			<Process />
			<Work />
			<Values />
			<Testimonials />
			<Engagement />
			<Faq />
			<Newsletter />
			<CTA />
		</main>
	);
}
