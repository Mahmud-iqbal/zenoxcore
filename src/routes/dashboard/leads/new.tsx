import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { LeadForm } from '@/components/pages/dashboard/leads/lead-form';
import { emptyLeadValues } from '@/components/pages/dashboard/leads/schemas';
import { createLead } from '@/server/admin/leads';

export const Route = createFileRoute('/dashboard/leads/new')({
	component: NewLeadPage,
});

function NewLeadPage() {
	const navigate = useNavigate();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-4xl'>
				<h1 className='mb-6 font-heading text-2xl font-semibold'>New lead</h1>
				<LeadForm
					defaultValues={emptyLeadValues}
					submitLabel='Create lead'
					onSubmit={async (values) => {
						await createLead({ data: values });
						await navigate({ to: '/dashboard/leads' });
					}}
				/>
			</div>
		</main>
	);
}
