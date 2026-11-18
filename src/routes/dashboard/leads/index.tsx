import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/leads/')({
	component: () => (
		<DashboardPlaceholder title='Leads' description='Review incoming leads.' />
	),
});
