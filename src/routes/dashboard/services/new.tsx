import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/services/new')({
	component: () => (
		<DashboardPlaceholder title='New service' description='Add a service.' />
	),
});
