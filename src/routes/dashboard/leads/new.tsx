import { createFileRoute } from '@tanstack/react-router';
import { LeadEditorPage } from '@/components/pages/dashboard/leads/lead-editor';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/leads/new')({
	head: () =>
		seo({
			title: `New lead | Dashboard | ${SITE_NAME}`,
			description: 'Add a lead to the sales pipeline.',
			path: '/dashboard/leads/new',
			noindex: true,
		}),
	component: NewLeadRoute,
});

function NewLeadRoute() {
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<LeadEditorPage />
		</div>
	);
}
