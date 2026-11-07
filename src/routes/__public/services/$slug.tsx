import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ServiceDetail } from '@/components/pages/services/detail';
import { buttonVariants } from '@/components/ui/button';
import {
	breadcrumbSchema,
	jsonLd,
	SITE_NAME,
	seo,
	serviceSchema,
} from '@/lib/seo';
import { flatServiceItems, toServiceCategory } from '@/lib/services';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/__public/services/$slug')({
	loader: async ({ params }) => {
		const categories = await listPublicServiceCategoriesFn();
		const index = categories.findIndex(
			(category) => category.slug === params.slug,
		);
		if (index < 0) throw notFound();
		return {
			category: categories[index],
			prev: categories[index - 1] ?? null,
			next: categories[index + 1] ?? null,
		};
	},
	head: ({ loaderData, params }) => {
		const category = loaderData?.category;

		if (!category) {
			return seo({
				title: `Service not found | ${SITE_NAME}`,
				description:
					'That service does not exist or has moved. Browse all ZenoxCore services instead.',
				path: `/services/${params.slug}`,
				noindex: true,
			});
		}

		const page = seo({
			title: `${category.name} | ${SITE_NAME}`,
			description: `${category.name} services from ZenoxCore. ${category.blurb} Explore what is included and how we work.`,
			path: `/services/${category.slug}`,
		});

		return {
			...page,
			scripts: [
				jsonLd(
					serviceSchema({
						name: category.name,
						slug: category.slug,
						description: category.blurb,
						offerings: flatServiceItems(category),
					}),
				),
				jsonLd(
					breadcrumbSchema([
						{ name: 'Home', path: '/' },
						{ name: 'Services', path: '/services' },
						{ name: category.name, path: `/services/${category.slug}` },
					]),
				),
			],
		};
	},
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
	const { category, prev, next } = Route.useLoaderData();
	return (
		<ServiceDetail
			category={toServiceCategory(category)}
			prev={prev ? toServiceCategory(prev) : null}
			next={next ? toServiceCategory(next) : null}
		/>
	);
}
