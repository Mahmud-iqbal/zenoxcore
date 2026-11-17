import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ServiceDetail } from '@/components/pages/services/service-detail';
import { buttonVariants } from '@/components/ui/button';
import { categories, getCategory, getServiceDetail } from '@/data/services';
import {
	breadcrumbSchema,
	faqPageSchema,
	pageSeo,
	serviceSchema,
} from '@/lib/seo';

export const Route = createFileRoute('/_public/services/$slug')({
	head: ({ params }) => {
		const service = getCategory(params.slug);
		if (!service) {
			return pageSeo({
				title: 'Service not found — ZenoxCore',
				description: 'That service does not exist.',
				path: `/services/${params.slug}`,
				noindex: true,
			});
		}
		const detail = getServiceDetail(service.slug);
		return pageSeo({
			title: `${service.name} — ZenoxCore`,
			description: service.blurb,
			path: `/services/${service.slug}`,
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Services', path: '/services' },
					{ name: service.name, path: `/services/${service.slug}` },
				]),
				serviceSchema({
					name: service.name,
					slug: service.slug,
					description: service.blurb,
					offerings: service.groups.flatMap((group) => group.items),
				}),
				...(detail ? [faqPageSchema(detail.faqs)] : []),
			],
		});
	},
	loader: ({ params }) => {
		if (!categories.some((service) => service.slug === params.slug)) {
			throw notFound();
		}
		return { slug: params.slug };
	},
	notFoundComponent: () => (
		<main className='bg-background px-4 py-24 lg:py-32'>
			<div className='container mx-auto'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					404
				</p>
				<h1 className='mt-4 font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl'>
					Service not found.
				</h1>
				<p className='mt-4 text-muted-foreground'>
					That service doesn't exist or has moved.
				</p>
				<Link to='/services' className={`${buttonVariants()} mt-8`}>
					See all services
				</Link>
			</div>
		</main>
	),
	component: ServicePage,
});

function ServicePage() {
	const data = Route.useLoaderData();
	if (!data) throw notFound();
	const { slug } = data;
	const index = categories.findIndex((service) => service.slug === slug);
	const service = categories[index];
	const detail = getServiceDetail(slug);

	if (!service || !detail) throw notFound();

	return (
		<ServiceDetail
			service={service}
			detail={detail}
			prev={categories[index - 1] ?? null}
			next={categories[index + 1] ?? null}
		/>
	);
}
