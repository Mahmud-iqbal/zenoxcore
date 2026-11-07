import { createFileRoute } from '@tanstack/react-router';
import { DashboardOverviewPage } from '@/components/pages/dashboard/overview/overview';
import { SITE_NAME, seo } from '@/lib/seo';
import { getDashboardOverviewFn } from '@/server/dashboard/functions';

export const Route = createFileRoute('/dashboard/')({
	loader: () => getDashboardOverviewFn(),
	head: () =>
		seo({
			title: `Overview | Dashboard | ${SITE_NAME}`,
			description: 'Lead and blog activity across the site.',
			path: '/dashboard',
			noindex: true,
		}),
	component: RouteComponent,
});

function RouteComponent() {
	const overview = Route.useLoaderData();
	const { user } = Route.useRouteContext();

	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<DashboardOverviewPage overview={overview} userName={user.name} />
		</div>
	);
}
