import { createFileRoute } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-brand';
import { ServicesHero } from '@/components/pages/services/hero';
import { ServicesGrid } from '@/components/pages/services/tiles';

export const Route = createFileRoute('/services/')({
	head: () => ({ meta: [{ title: 'Services' }] }),
	component: Services,
});

function Services() {
	return (
		<div>
			<ServicesHero />
			<ServicesGrid />
			<CtaBand />
		</div>
	);
}
