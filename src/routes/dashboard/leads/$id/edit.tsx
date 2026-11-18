import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/leads/$id/edit')({
	component: () => (
		<DashboardPlaceholder title='Edit lead' description='Update a lead.' />
	),
});
