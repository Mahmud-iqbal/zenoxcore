import { createFileRoute } from '@tanstack/react-router';
import { AboutPage } from '@/components/pages/about/about-page';
import { CtaBand } from '@/components/pages/services/cta-band';
import { breadcrumbSchema, pageSeo } from '@/lib/seo';

export const Route = createFileRoute('/_public/about')({
	component: About,
	head: () =>
		pageSeo({
			title: 'About — ZenoxCore',
			description:
				'Learn about ZenoxCore: a small, focused digital studio building websites, software and systems that are clear, fast and built to last.',
			path: '/about',
			schema: [
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'About', path: '/about' },
				]),
			],
		}),
});

function About() {
	return (
		<>
			<AboutPage />
			<CtaBand />
		</>
	);
}
