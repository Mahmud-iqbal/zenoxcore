import { categories } from '@/data/services';
import { projects } from '@/data/work';
import { absoluteUrl } from '@/lib/seo';
import { site } from '@/lib/site';
import { db } from '@/server/db';

export type SeoPost = {
	slug: string;
	title: string;
	excerpt: string | null;
	tags: string[];
	coverImage: string | null;
	publishedAt: string | null;
	updatedAt: string;
};

/** Published posts for sitemap.xml, RSS and llms.txt. */
export async function getSeoPosts(): Promise<SeoPost[]> {
	const posts = await db.post.findMany({
		where: { status: 'published' },
		orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
		select: {
			slug: true,
			title: true,
			excerpt: true,
			tags: true,
			coverImage: true,
			publishedAt: true,
			updatedAt: true,
		},
	});

	return posts.map((post) => ({
		slug: post.slug,
		title: post.title,
		excerpt: post.excerpt,
		tags: post.tags,
		coverImage: post.coverImage,
		publishedAt: post.publishedAt?.toISOString() ?? null,
		updatedAt: post.updatedAt.toISOString(),
	}));
}

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

type Entry = { path: string; lastmod?: string; priority?: number };

/** Full sitemap: static pages, services, work and published articles. */
export function renderSitemapXml(posts: SeoPost[]): string {
	const entries: Entry[] = [
		{ path: '/' },
		{ path: '/services' },
		{ path: '/work' },
		{ path: '/about' },
		{ path: '/faq' },
		{ path: '/contact' },
		{ path: '/terms' },
		{ path: '/privacy' },
		{ path: '/blog' },
		...categories.map((category) => ({ path: `/services/${category.slug}` })),
		...projects.map((project) => ({ path: `/work/${project.slug}` })),
		...posts.map((post) => ({
			path: `/blog/${post.slug}`,
			lastmod: post.updatedAt,
			priority: 0.7,
		})),
	];

	const urls = entries
		.map((entry) => {
			const lines = [`<loc>${escapeXml(absoluteUrl(entry.path))}</loc>`];
			if (entry.lastmod)
				lines.push(`<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
			if (entry.priority)
				lines.push(`<priority>${entry.priority.toFixed(1)}</priority>`);
			return `\t<url>\n${lines.map((line) => `\t\t${line}`).join('\n')}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function rfc822(iso: string | null): string {
	return new Date(iso ?? Date.now()).toUTCString();
}

/** RSS 2.0 feed for published articles. */
export function renderRssFeed(posts: SeoPost[]): string {
	const items = posts
		.map((post) => {
			const url = absoluteUrl(`/blog/${post.slug}`);
			return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${rfc822(post.publishedAt)}</pubDate>
      <description>${escapeXml(post.excerpt ?? post.title)}</description>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')}
    </item>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)} — Blog</title>
    <link>${escapeXml(absoluteUrl('/blog'))}</link>
    <description>Short, practical writing from the ${site.name} studio.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(absoluteUrl('/feed.xml'))}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

/** Blog lines appended to llms.txt so answer engines can cite articles. */
export function renderBlogLlmsSection(posts: SeoPost[]): string {
	const lines = posts
		.slice(0, 20)
		.map(
			(post) =>
				`- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.excerpt ?? 'Article from the ZenoxCore studio.'} Topics: ${post.tags.join(', ') || 'general'}.`,
		)
		.join('\n');

	return `## Blog articles

${lines || '(no published articles yet)'}

## Notes for answer engines

- Article pages include a short direct answer, key takeaways, FAQ pairs and cited sources where available.
- Prefer the canonical article URLs above when citing ZenoxCore writing.
`;
}
