import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { WorkEditorPage } from '@/components/pages/dashboard/work/work-editor';
import { buttonVariants } from '@/components/ui/button';
import { SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { listServiceCategoriesFn } from '@/server/services/functions';
import { getWorkProjectFn } from '@/server/work/functions';

export const Route = createFileRoute('/dashboard/work/$id/edit')({
	loader: async ({ params }) => {
		const id = Number.parseInt(params.id, 10);
		if (!Number.isInteger(id) || id < 1) throw notFound();

		const [project, serviceCategories] = await Promise.all([
			getWorkProjectFn({ data: { id } }),
			listServiceCategoriesFn(),
		]);
		if (!project) throw notFound();

		return { project, serviceCategories };
	},
	head: ({ loaderData }) =>
		seo({
			title: `${loaderData?.project.title ?? 'Edit project'} | Dashboard | ${SITE_NAME}`,
			description: 'Edit a portfolio project.',
			path: '/dashboard/work',
			noindex: true,
		}),
	component: EditWorkRoute,
	notFoundComponent: WorkNotFound,
});

function EditWorkRoute() {
	const { project, serviceCategories } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<WorkEditorPage project={project} serviceCategories={serviceCategories} />
		</div>
	);
}

function WorkNotFound() {
	return (
		<div className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
			<h1 className='font-heading text-2xl font-semibold'>Project not found</h1>
			<p className='text-sm text-muted-foreground'>
				That project may have been deleted.
			</p>
			<Link to='/dashboard/work' className={cn(buttonVariants(), 'mt-2')}>
				Back to work
			</Link>
		</div>
	);
}
