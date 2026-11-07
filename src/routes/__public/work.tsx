import { createFileRoute } from '@tanstack/react-router';
import WorkPage from '@/components/pages/work/page';
import { projects as exampleProjects } from '@/data/work';
import { SITE_NAME, seo } from '@/lib/seo';
import { listPublicWorkProjectsFn } from '@/server/work/functions';

export const Route = createFileRoute('/__public/work')({
	loader: async () => {
		const projects = await listPublicWorkProjectsFn();
		// Keep the site populated until an admin adds the first real project.
		return { projects: projects.length > 0 ? projects : exampleProjects };
	},
	head: () =>
		seo({
			title: `Our work | ${SITE_NAME}`,
			description:
				'See websites, software, AI, automation and marketing projects built by ZenoxCore. Open any project to see the challenge, the solution and the result.',
			path: '/work',
		}),
	component: WorkRoute,
});

function WorkRoute() {
	const { projects } = Route.useLoaderData();
	return <WorkPage projects={projects} />;
}
