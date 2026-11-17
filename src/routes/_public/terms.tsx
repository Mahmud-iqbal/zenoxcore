import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/pages/legal/legal-page';
import { terms } from '@/data/legal';
import { breadcrumbSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/terms')({
	component: Terms,
	head: () =>
		pageSeo({
			title: 'Terms of Service — ZenoxCore',
			description: terms.description,
			path: '/terms',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Terms of Service', path: '/terms' },
				]),
			],
		}),
});

function Terms() {
	return <LegalPage document={terms} />;
}
