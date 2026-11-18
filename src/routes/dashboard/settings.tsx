import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/settings')({
	component: () => (
		<DashboardPlaceholder title='Settings' description='Configure the site.' />
	),
});
