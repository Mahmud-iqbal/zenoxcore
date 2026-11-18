import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/work/')({
	component: () => (
		<DashboardPlaceholder title='Work' description='Manage case studies.' />
	),
});
