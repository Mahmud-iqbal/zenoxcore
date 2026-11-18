import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/pages/about')({
	component: () => (
		<DashboardPlaceholder
			title='About page'
			description='Edit the about page.'
		/>
	),
});
