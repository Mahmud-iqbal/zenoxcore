import { createFileRoute } from '@tanstack/react-router';
import { SITE_NAME, seo } from '@/lib/seo';

export const Route = createFileRoute('/__public/blog')({
	// No articles exist yet: keep the placeholder out of search indexes.
	head: () =>
		seo({
			title: `Blog | ${SITE_NAME}`,
			description:
				'ZenoxCore insights on web development, AI, automation and digital growth.',
			path: '/blog',
			noindex: true,
		}),
	component: Blog,
});

function Blog() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Blog</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Insights and updates.
			</p>
		</div>
	);
}
