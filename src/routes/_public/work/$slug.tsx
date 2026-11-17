import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { WorkDetail } from '@/components/pages/work/work-detail';
import { buttonVariants } from '@/components/ui/button';
import { getProject, getProjectExtra, projects } from '@/data/work';
import { articleSchema, breadcrumbSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/work/$slug')({
	head: ({ params }) => {
		const project = getProject(params.slug);
		if (!project) {
			return pageSeo({
				title: 'Project not found — ZenoxCore',
				description: 'That case study does not exist.',
				path: `/work/${params.slug}`,
				noindex: true,
			});
		}
		return pageSeo({
			title: `${project.title} — ${project.client} | ZenoxCore`,
			description: project.summary,
			path: `/work/${project.slug}`,
			image: project.image,
			type: 'article',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Work', path: '/work' },
					{ name: project.client, path: `/work/${project.slug}` },
				]),
				articleSchema({
					title: `${project.title} — ${project.client}`,
					description: project.summary,
					path: `/work/${project.slug}`,
					image: project.image,
				}),
			],
		});
	},
	loader: ({ params }) => {
		if (!getProject(params.slug)) throw notFound();
		return { slug: params.slug };
	},
	notFoundComponent: () => (
		<main className='bg-background px-4 py-24 lg:py-32'>
			<div className='container mx-auto'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					404
				</p>
				<h1 className='mt-4 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl'>
					Project not found.
				</h1>
				<p className='mt-4 text-muted-foreground'>
					That case study doesn't exist or has moved.
				</p>
				<Link to='/work' className={`${buttonVariants()} mt-8`}>
					See all work
				</Link>
			</div>
		</main>
	),
	component: WorkPage,
});

function WorkPage() {
	const data = Route.useLoaderData();
	if (!data) throw notFound();
	const { slug } = data;
	const index = projects.findIndex((project) => project.slug === slug);
	const project = getProject(slug);
	const extra = getProjectExtra(slug);

	if (!project || !extra) throw notFound();

	return (
		<WorkDetail
			project={project}
			extra={extra}
			next={projects[index + 1] ?? null}
		/>
	);
}
