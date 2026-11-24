import { createFileRoute } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-band';
import { WorkGrid } from '@/components/pages/work/work-grid';
import { breadcrumbSchema, itemListSchema, pageSeo } from '@/lib/seo';
import { getPublishedProjects } from '@/server/projects';

export const Route = createFileRoute('/_public/work/')({
	loader: () => getPublishedProjects(),
	head: ({ loaderData }) =>
		pageSeo({
			title: 'Selected Work — ZenoxCore',
			description:
				'Explore selected ZenoxCore projects: websites, AI and automation, custom software, SEO and e-commerce work built to deliver real results.',
			path: '/work',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Work', path: '/work' },
				]),
				itemListSchema(
					(loaderData ?? []).map((project) => ({
						name: `${project.client} — ${project.title}`,
						path: `/work/${project.slug}`,
						description: project.summary,
					})),
				),
			],
		}),
	component: Work,
});

function Work() {
	return (
		<>
			<WorkGrid projects={Route.useLoaderData()} />
			<CtaBand />
		</>
	);
}
