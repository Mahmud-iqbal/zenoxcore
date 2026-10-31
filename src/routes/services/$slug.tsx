import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ServiceDetail } from '@/components/pages/services/detail';
import { buttonVariants } from '@/components/ui/button';
import { getCategory } from '@/data/services';

export const Route = createFileRoute('/services/$slug')({
	loader: ({ params }) => {
		if (!getCategory(params.slug)) throw notFound();
		return { slug: params.slug };
	},
	head: ({ params }) => ({
		meta: [
			{ title: `${getCategory(params.slug)?.name ?? 'Service'} | Services` },
		],
	}),
	notFoundComponent: () => (
		<div className='container mx-auto px-4 py-24'>
			<h1 className='text-4xl font-semibold tracking-tight'>
				Service not found
			</h1>
			<p className='mt-3 text-muted-foreground'>
				That service does not exist or has moved.
			</p>
			<Link to='/services' className={`${buttonVariants()} mt-8`}>
				See all services
			</Link>
		</div>
	),
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams();
	return <ServiceDetail slug={slug} />;
}
