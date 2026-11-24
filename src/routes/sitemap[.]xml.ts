import { createFileRoute } from '@tanstack/react-router';
import { getSeoProjects } from '@/server/project-seo';
import { getSeoPosts, renderSitemapXml } from '@/server/seo';

export const Route = createFileRoute('/sitemap.xml')({
	server: {
		handlers: {
			GET: async () =>
				new Response(
					renderSitemapXml(await getSeoPosts(), await getSeoProjects()),
					{
						headers: {
							'content-type': 'application/xml; charset=utf-8',
							'cache-control':
								'public, max-age=300, stale-while-revalidate=600',
						},
					},
				),
		},
	},
});
