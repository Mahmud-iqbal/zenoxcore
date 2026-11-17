import { createFileRoute } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-band';
import { WorkGrid } from '@/components/pages/work/work-grid';
import { projects } from '@/data/work';
import { breadcrumbSchema, itemListSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/work/')({
	component: Work,
	head: () =>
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
					projects.map((project) => ({
						name: `${project.client} — ${project.title}`,
						path: `/work/${project.slug}`,
						description: project.summary,
					})),
				),
			],
		}),
});

function Work() {
	return (
		<>
			<WorkGrid projects={projects} />
			<CtaBand />
		</>
	);
}
