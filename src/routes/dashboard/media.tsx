import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/media')({
	component: () => (
		<DashboardPlaceholder
			title='Media'
			description='Manage uploaded images and files.'
		/>
	),
});
