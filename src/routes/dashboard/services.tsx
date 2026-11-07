import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router';
import { ServiceListPage } from '@/components/pages/dashboard/services/service-list';
import { SITE_NAME, seo } from '@/lib/seo';
import { listServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/dashboard/services')({
	loader: () => listServiceCategoriesFn(),
	head: () =>
		seo({
			title: `Services | Dashboard | ${SITE_NAME}`,
			description: 'Manage the services shown on the website.',
			path: '/dashboard/services',
			noindex: true,
		}),
	component: ServicesRoute,
});

function ServicesRoute() {
	const categories = Route.useLoaderData();
	const pathname = useLocation({ select: (location) => location.pathname });
	if (pathname !== '/dashboard/services') return <Outlet />;

	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<ServiceListPage categories={categories} />
		</div>
	);
}
