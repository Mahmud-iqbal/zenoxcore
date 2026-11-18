import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/users')({
	component: () => (
		<DashboardPlaceholder
			title='Users'
			description='Manage dashboard accounts.'
		/>
	),
});
