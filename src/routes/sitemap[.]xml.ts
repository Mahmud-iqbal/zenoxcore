import { createFileRoute } from '@tanstack/react-router';
import { categories } from '@/data/services';
import { absoluteUrl, indexablePages } from '@/lib/seo';

const paths = [
	...indexablePages.map((page) => page.path),
	...categories.map((category) => `/services/${category.slug}`),
];

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function buildSitemap() {
	const urls = paths
		.map(
			(path) =>
				`\t<url>\n\t\t<loc>${escapeXml(absoluteUrl(path))}</loc>\n\t</url>`,
		)
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const Route = createFileRoute('/sitemap.xml')({
	server: {
		handlers: {
			GET: () =>
				new Response(buildSitemap(), {
					headers: {
						'content-type': 'application/xml; charset=utf-8',
						'cache-control': 'public, max-age=3600',
					},
				}),
		},
	},
});
