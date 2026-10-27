import { createFileRoute } from '@tanstack/react-router';
import Hero from '@/components/pages/about/hero';
import {
	Expertise,
	Statement,
	Story,
	Team,
	Values,
} from '@/components/pages/about/sections';

export const Route = createFileRoute('/about')({
	head: () => ({ meta: [{ title: 'About us' }] }),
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
