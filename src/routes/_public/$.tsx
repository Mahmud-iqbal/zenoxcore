import { createFileRoute, notFound } from '@tanstack/react-router';
import { NotFoundPage } from '@/components/pages/not-found';
import { pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/$')({
	loader: () => {
		throw notFound();
	},
	head: () =>
		pageSeo({
			title: 'Page not found — ZenoxCore',
			description: 'The page you requested could not be found.',
			path: '/404',
			noindex: true,
		}),
	notFoundComponent: NotFoundPage,
});
