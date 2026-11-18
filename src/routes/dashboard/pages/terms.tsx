import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/pages/terms')({
	component: () => (
		<DashboardPlaceholder
			title='Terms of service'
			description='Edit the terms of service.'
		/>
	),
});
