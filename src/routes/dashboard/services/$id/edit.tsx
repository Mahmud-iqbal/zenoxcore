import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ServiceEditorPage } from '@/components/pages/dashboard/services/service-editor';
import { buttonVariants } from '@/components/ui/button';
import { SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { getServiceCategoryFn } from '@/server/services/functions';

export const Route = createFileRoute('/dashboard/services/$id/edit')({
	loader: async ({ params }) => {
		const id = Number.parseInt(params.id, 10);
		if (!Number.isInteger(id) || id < 1) throw notFound();
		const category = await getServiceCategoryFn({ data: { id } });
		if (!category) throw notFound();
		return { category };
	},
	head: ({ loaderData }) =>
		seo({
			title: `${loaderData?.category.name ?? 'Edit service'} | Dashboard | ${SITE_NAME}`,
			description: 'Edit a website service.',
			path: '/dashboard/services',
			noindex: true,
		}),
	component: EditServiceRoute,
	notFoundComponent: ServiceNotFound,
});

function EditServiceRoute() {
	const { category } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<ServiceEditorPage category={category} />
		</div>
	);
}

function ServiceNotFound() {
	return (
		<div className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
			<h1 className='font-heading text-2xl font-semibold'>Service not found</h1>
			<p className='text-sm text-muted-foreground'>
				That service may have been deleted.
			</p>
			<Link to='/dashboard/services' className={cn(buttonVariants(), 'mt-2')}>
				Back to services
			</Link>
		</div>
	);
}
