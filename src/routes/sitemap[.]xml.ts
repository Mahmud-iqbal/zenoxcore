import { createFileRoute } from '@tanstack/react-router';
import { categories } from '@/data/services';
import { absoluteUrl, indexablePages } from '@/lib/seo';
import { listSitemapDataFn } from '@/server/blog/functions';
import { listPublicWorkProjectsFn } from '@/server/work/functions';

type SitemapEntry = { path: string; lastmod?: string };

const staticPaths = [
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

/** Live blog URLs; a DB hiccup must not take the whole sitemap down. */
async function getBlogEntries(): Promise<SitemapEntry[]> {
	try {
		const { posts, categories: blogCategories } = await listSitemapDataFn({
			data: { limit: 200 },
		});

		return [
			...blogCategories.map((category) => ({
				path: `/blog/category/${category.slug}`,
				lastmod: category.latestPostAt?.slice(0, 10),
			})),
			...posts.map((post) => ({
				path: `/blog/${post.slug}`,
				lastmod: post.updatedAt.slice(0, 10),
			})),
		];
	} catch (error) {
		console.error('[sitemap] could not load blog entries:', error);
		return [];
	}
}

/** Live case-study URLs; a DB hiccup must not take the whole sitemap down. */
async function getWorkEntries(): Promise<SitemapEntry[]> {
	try {
		const projects = await listPublicWorkProjectsFn();
		return projects.map((project) => ({
			path: `/work/${project.id}`,
			lastmod: project.updatedAt.slice(0, 10),
		}));
	} catch (error) {
		console.error('[sitemap] could not load work projects:', error);
		return [];
	}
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
				const [blogEntries, workEntries] = await Promise.all([
					getBlogEntries(),
					getWorkEntries(),
				]);
				const entries: SitemapEntry[] = [
					...staticPaths.map((path) => ({ path })),
					...blogEntries,
					...workEntries,
				];

				return new Response(buildSitemap(entries), {
					headers: {
						'content-type': 'application/xml; charset=utf-8',
						'cache-control': 'public, max-age=3600',
					},
				});
			},
		},
	},
});
