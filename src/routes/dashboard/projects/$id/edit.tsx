import { createFileRoute, notFound } from '@tanstack/react-router';
import { ProjectForm } from '@/components/pages/dashboard/projects/project-form';
import type { ProjectFormValues } from '@/components/pages/dashboard/projects/schemas';
import { getAdminProject, updateProject } from '@/server/admin/projects';

export const Route = createFileRoute('/dashboard/projects/$id/edit')({
	loader: async ({ params }) => {
		const project = await getAdminProject({ data: { id: params.id } });
		if (!project) throw notFound();
		return project;
	},
	component: EditProjectPage,
});

function EditProjectPage() {
	const project = Route.useLoaderData();

	const defaults: ProjectFormValues = {
		client: project.client,
		title: project.title,
		slug: project.slug,
		category: project.category,
		year: project.year,
		summary: project.summary,
		result: project.result,
		liveUrl: project.liveUrl ?? '',
		image: project.image,
		imageAlt: project.imageAlt ?? '',
		gallery: project.gallery,
		services: project.services,
		challenge: project.challenge,
		approach: project.approach,
		outcome: project.outcome,
		deliverables: project.deliverables,
		technologies: project.technologies,
		timeline: project.timeline,
		metrics: project.metrics,
		testimonial: project.testimonial,
		homeDescription: project.homeDescription ?? '',
		status: project.status,
		featured: project.featured,
		sortOrder: project.sortOrder,
	};

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-4xl'>
				<div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
					<h1 className='font-heading text-2xl font-semibold'>Edit project</h1>
					<span className='text-sm text-muted-foreground'>/{project.slug}</span>
				</div>
				<ProjectForm
					defaultValues={defaults}
					submitLabel='Save changes'
					onSubmit={async (values) => {
						await updateProject({ data: { ...values, id: project.id } });
					}}
				/>
			</div>
		</main>
	);
}
