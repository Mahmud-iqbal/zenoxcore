import { createFileRoute } from '@tanstack/react-router';
import { categories } from '@/data/services';
import { projects } from '@/data/work';
import { absoluteUrl, indexablePages } from '@/lib/seo';

type SitemapEntry = { path: string; lastmod?: string };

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

const entries: SitemapEntry[] = [
	...indexablePages.map((page) => ({ path: page.path })),
	...categories.map((category) => ({ path: `/services/${category.slug}` })),
	...projects.map((project) => ({ path: `/work/${project.slug}` })),
];

export const Route = createFileRoute('/sitemap.xml')({
	server: {
		handlers: {
			GET: () =>
				new Response(buildSitemap(entries), {
					headers: {
						'content-type': 'application/xml; charset=utf-8',
						'cache-control': 'public, max-age=3600',
					},
				}),
		},
	},
});
