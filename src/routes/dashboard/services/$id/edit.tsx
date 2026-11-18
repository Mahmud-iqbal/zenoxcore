import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/services/$id/edit')({
	component: () => (
		<DashboardPlaceholder
			title='Edit service'
			description='Update a service.'
		/>
	),
});
