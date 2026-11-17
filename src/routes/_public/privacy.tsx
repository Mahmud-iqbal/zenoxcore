import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/pages/legal/legal-page';
import { privacy } from '@/data/legal';
import { breadcrumbSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/privacy')({
	component: Privacy,
	head: () =>
		pageSeo({
			title: 'Privacy Policy — ZenoxCore',
			description: privacy.description,
			path: '/privacy',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Privacy Policy', path: '/privacy' },
				]),
			],
		}),
});

function Privacy() {
	return <LegalPage document={privacy} />;
}
