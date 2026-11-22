import { createFileRoute } from '@tanstack/react-router';
import { getSeoPosts, renderSitemapXml } from '@/server/seo';

export const Route = createFileRoute('/sitemap.xml')({
	server: {
		handlers: {
			GET: async () =>
				new Response(renderSitemapXml(await getSeoPosts()), {
					headers: {
						'content-type': 'application/xml; charset=utf-8',
						'cache-control': 'public, max-age=300, stale-while-revalidate=600',
					},
				}),
		},
	},
});
