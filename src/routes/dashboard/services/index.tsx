import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/services/')({
	component: () => (
		<DashboardPlaceholder
			title='Services'
			description='Manage your service catalogue.'
		/>
	),
});
