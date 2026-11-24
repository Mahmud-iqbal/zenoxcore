import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { WorkDetail } from '@/components/pages/work/work-detail';
import { buttonVariants } from '@/components/ui/button';
import { articleSchema, breadcrumbSchema, pageSeo } from '@/lib/seo';
import { getPublishedProjectBySlug } from '@/server/projects';

export const Route = createFileRoute('/_public/work/$slug')({
	loader: async ({ params }) => {
		const result = await getPublishedProjectBySlug({
			data: { slug: params.slug },
		});
		if (!result) throw notFound();
		return result;
	},
	head: ({ loaderData }) => {
		if (!loaderData) {
			return pageSeo({
				title: 'Project not found — ZenoxCore',
				description: 'That case study does not exist.',
				path: '/work',
				noindex: true,
			});
		}
		const { project } = loaderData;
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
	const { project, extra, next } = Route.useLoaderData();
	return <WorkDetail project={project} extra={extra} next={next} />;
}
