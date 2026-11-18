import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/leads/new')({
	component: () => (
		<DashboardPlaceholder title='New lead' description='Add a lead.' />
	),
});
