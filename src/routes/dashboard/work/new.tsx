import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/work/new')({
	component: () => (
		<DashboardPlaceholder title='New project' description='Add a case study.' />
	),
});
