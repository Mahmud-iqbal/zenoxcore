import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/pages/legal/page';
import { privacy } from '@/data/legal';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/__public/privacy')({
	head: () =>
		seo({
			title: `Privacy Policy | ${SITE_NAME}`,
			description: privacy.description,
			path: '/privacy',
		}),
	component: Privacy,
});

function Privacy() {
	return <LegalPage document={privacy} />;
}
