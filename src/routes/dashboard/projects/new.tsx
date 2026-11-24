import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ProjectForm } from '@/components/pages/dashboard/projects/project-form';
import { emptyProjectValues } from '@/components/pages/dashboard/projects/schemas';
import { createProject } from '@/server/admin/projects';

export const Route = createFileRoute('/dashboard/projects/new')({
	component: NewProjectPage,
});

function NewProjectPage() {
	const navigate = useNavigate();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-4xl'>
				<h1 className='mb-6 font-heading text-2xl font-semibold'>
					New project
				</h1>
				<ProjectForm
					defaultValues={emptyProjectValues}
					submitLabel='Create project'
					onSubmit={async (values) => {
						await createProject({ data: values });
						await navigate({ to: '/dashboard/projects' });
					}}
				/>
			</div>
		</main>
	);
}
