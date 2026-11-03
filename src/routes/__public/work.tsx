import { createFileRoute } from '@tanstack/react-router';
import WorkPage from '@/components/pages/work/page';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/__public/work')({
	head: () =>
		seo({
			title: `Our work | ${SITE_NAME}`,
			description:
				'See websites, software, AI, automation and marketing projects built by ZenoxCore. Open any project to see the challenge, the solution and the result.',
			path: '/work',
		}),
	component: WorkPage,
});
