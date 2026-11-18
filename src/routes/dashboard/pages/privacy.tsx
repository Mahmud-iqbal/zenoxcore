import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/pages/privacy')({
	component: () => (
		<DashboardPlaceholder
			title='Privacy policy'
			description='Edit the privacy policy.'
		/>
	),
});
