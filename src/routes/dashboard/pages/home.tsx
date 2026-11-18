import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/pages/home')({
	component: () => (
		<DashboardPlaceholder
			title='Home page'
			description='Edit the homepage sections.'
		/>
	),
});
