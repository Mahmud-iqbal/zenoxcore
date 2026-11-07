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
import { toServiceCategory } from '@/lib/services';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/__public/about')({
	loader: () => listPublicServiceCategoriesFn(),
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
	const categories = Route.useLoaderData().map(toServiceCategory);
	return (
		<>
			<Hero />
			<Statement />
			<Values />
			<Story />
			<Team />
			<Expertise categories={categories} />
		</>
	);
}
