import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/pages/legal/page';
import { terms } from '@/data/legal';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/__public/terms')({
	head: () =>
		seo({
			title: `Terms of Service | ${SITE_NAME}`,
			description: terms.description,
			path: '/terms',
		}),
	component: Terms,
});

function Terms() {
	return <LegalPage document={terms} />;
}
