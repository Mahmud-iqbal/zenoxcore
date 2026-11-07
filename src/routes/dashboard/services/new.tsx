import { createFileRoute } from '@tanstack/react-router';
import { ServiceEditorPage } from '@/components/pages/dashboard/services/service-editor';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/dashboard/services/new')({
	head: () =>
		seo({
			title: `New service | Dashboard | ${SITE_NAME}`,
			description: 'Add a service to the website.',
			path: '/dashboard/services',
			noindex: true,
		}),
	component: NewServiceRoute,
});

function NewServiceRoute() {
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<ServiceEditorPage />
		</div>
	);
}
