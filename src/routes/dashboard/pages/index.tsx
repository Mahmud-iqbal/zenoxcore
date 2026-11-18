import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/pages/')({
	component: () => (
		<DashboardPlaceholder title='Pages' description='Edit site content.' />
	),
});
