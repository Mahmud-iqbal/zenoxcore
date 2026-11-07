import { createFileRoute } from '@tanstack/react-router';
import { absoluteUrl, indexablePages } from '@/lib/seo';
import { listSitemapDataFn } from '@/server/blog/functions';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';
import { listPublicWorkProjectsFn } from '@/server/work/functions';

type SitemapEntry = { path: string; lastmod?: string };

const staticPaths = [...indexablePages.map((page) => page.path)];

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function buildSitemap(entries: SitemapEntry[]) {
	const urls = entries
		.map(
			(entry) =>
				`\t<url>\n\t\t<loc>${escapeXml(absoluteUrl(entry.path))}</loc>${
					entry.lastmod
						? `\n\t\t<lastmod>${escapeXml(entry.lastmod)}</lastmod>`
						: ''
				}\n\t</url>`,
		)
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const Route = createFileRoute('/sitemap.xml')({
	server: {
		handlers: {
			GET: async () => {
				try {
					const [
						{ posts, categories: blogCategories },
						workProjects,
						serviceCategories,
					] = await Promise.all([
						listSitemapDataFn({ data: { limit: 200 } }),
						listPublicWorkProjectsFn(),
						listPublicServiceCategoriesFn(),
					]);
					const entries: SitemapEntry[] = [
						...staticPaths.map((path) => ({ path })),
						...serviceCategories.map((category) => ({
							path: `/services/${category.slug}`,
							lastmod: category.updatedAt.slice(0, 10),
						})),
						...blogCategories.map((category) => ({
							path: `/blog/category/${category.slug}`,
							lastmod: category.latestPostAt?.slice(0, 10),
						})),
						...posts.map((post) => ({
							path: `/blog/${post.slug}`,
							lastmod: post.updatedAt.slice(0, 10),
						})),
						...workProjects.map((project) => ({
							path: `/work/${project.id}`,
							lastmod: project.updatedAt.slice(0, 10),
						})),
					];

					return new Response(buildSitemap(entries), {
						headers: {
							'content-type': 'application/xml; charset=utf-8',
							'cache-control': 'public, max-age=3600',
						},
					});
				} catch (error) {
					console.error('[sitemap] could not load public data:', error);
					return new Response('Service unavailable', {
						status: 503,
						headers: { 'cache-control': 'no-store' },
					});
				}
			},
		},
	},
});
