import { createFileRoute } from '@tanstack/react-router';
import Hero from '@/components/pages/about/hero';
import {
	Expertise,
	Statement,
	Story,
	Team,
	Values,
} from '@/components/pages/about/sections';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/__public/about')({
	head: () =>
		seo({
			title: `About us | ${SITE_NAME}`,
			description:
				'Meet the team behind ZenoxCore. We are a digital agency designing, building and maintaining websites, software, AI and automation for teams that need work to ship.',
			path: '/about',
		}),
	component: About,
});

function About() {
	return (
		<>
			<Hero />
			<Statement />
			<Values />
			<Story />
			<Team />
			<Expertise />
		</>
	);
}
