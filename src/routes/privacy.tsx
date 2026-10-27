import { createFileRoute } from '@tanstack/react-router';
import { LegalPage } from '@/components/pages/legal/page';
import { privacy } from '@/data/legal';

export const Route = createFileRoute('/privacy')({
	head: () => ({
		meta: [
			{ title: 'Privacy Policy' },
			{ name: 'description', content: privacy.description },
		],
	}),
	component: Privacy,
});

function Privacy() {
	return <LegalPage document={privacy} />;
}
