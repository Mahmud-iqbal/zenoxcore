import { createFileRoute } from '@tanstack/react-router';
import { getSeoPosts, renderRssFeed } from '@/server/seo';

export const Route = createFileRoute('/feed.xml')({
	server: {
		handlers: {
			GET: async () =>
				new Response(renderRssFeed(await getSeoPosts()), {
					headers: {
						'content-type': 'application/rss+xml; charset=utf-8',
						'cache-control': 'public, max-age=300, stale-while-revalidate=600',
					},
				}),
		},
	},
});
