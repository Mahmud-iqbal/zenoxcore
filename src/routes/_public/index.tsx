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
import {
	faqPageSchema,
	itemListSchema,
	localBusinessSchema,
	organizationSchema,
	pageSeo,
	websiteSchema,
} from '@/lib/seo';
import { getFeaturedProjects, getPublishedProjects } from '@/server/projects';

export const Route = createFileRoute('/_public/')({
	loader: async () => ({
		projects: await getPublishedProjects(),
		featured: await getFeaturedProjects(),
	}),
	head: ({ loaderData }) =>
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
					(loaderData?.projects ?? []).map((project) => ({
						name: `${project.client} — ${project.title}`,
						path: `/work/${project.slug}`,
						description: project.summary,
					})),
				),
				faqPageSchema(homeFaqs),
			],
		}),
	component: Home,
});

function Home() {
	const { projects, featured } = Route.useLoaderData();
	return (
		<main>
			<Hero />
			<Tech />
			<Services />
			<Stats />
			<Process />
			<Work projects={featured.length ? featured : projects} />
			<Values />
			<Testimonials projects={projects} />
			<Engagement />
			<Faq />
			<Newsletter />
			<CTA />
		</main>
	);
}
