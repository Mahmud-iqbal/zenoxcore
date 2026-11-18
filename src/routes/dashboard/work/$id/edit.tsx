import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/work/$id/edit')({
	component: () => (
		<DashboardPlaceholder
			title='Edit project'
			description='Update a case study.'
		/>
	),
});
