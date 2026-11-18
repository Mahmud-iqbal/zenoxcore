import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/navigation')({
	component: () => (
		<DashboardPlaceholder title='Navigation' description='Manage site menus.' />
	),
});
