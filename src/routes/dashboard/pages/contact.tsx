import { createFileRoute } from '@tanstack/react-router';
import { DashboardPlaceholder } from '@/components/pages/dashboard/placeholder';

export const Route = createFileRoute('/dashboard/pages/contact')({
	component: () => (
		<DashboardPlaceholder
			title='Contact page'
			description='Edit contact details.'
		/>
	),
});
