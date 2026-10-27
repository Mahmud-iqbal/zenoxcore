import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/pages/legal/page';
import { terms } from '@/data/legal';

export const Route = createFileRoute('/terms')({
	head: () => ({
		meta: [
			{ title: 'Terms of Service' },
			{ name: 'description', content: terms.description },
		],
	}),
	component: Terms,
});

function Terms() {
	return <LegalPage document={terms} />;
}
