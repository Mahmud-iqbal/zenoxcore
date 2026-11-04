// GET /feed.xml — RSS 2.0 feed of published posts. Discovery channel for
// readers and AI aggregators alike; kept in sync with the sitemap route.
// noindex posts are excluded: syndication surfaces must not circulate URLs
// that carry meta robots noindex.
import { createFileRoute } from '@tanstack/react-router';
import { site } from '@/data/site';
import { absoluteUrl, SITE_NAME } from '@/lib/seo';
import { listFeedPostsFn } from '@/server/blog/functions';

function xmlEscape(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function buildFeed(
	items: Awaited<ReturnType<typeof listFeedPostsFn>>['items'],
) {
	const entries = items.map((post) => {
		const url = absoluteUrl(`/blog/${post.slug}`);
		const markdown = absoluteUrl(`/md/blog/${post.slug}`);
		const description = post.excerpt
			? `${post.excerpt}\nRaw markdown: ${markdown}`
			: `Raw markdown: ${markdown}`;

		return `    <item>
      <title>${xmlEscape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
${post.publishedAt ? `      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>\n` : ''}      <description>${xmlEscape(description)}</description>
${post.category ? `      <category>${xmlEscape(post.category.name)}</category>\n` : ''}    </item>`;
	});

	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(`${SITE_NAME} blog`)}</title>
    <link>${absoluteUrl('/blog')}</link>
    <description>${xmlEscape(site.description)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link rel="self" type="application/rss+xml" href="${absoluteUrl('/feed.xml')}"/>
${entries.join('\n')}
  </channel>
</rss>
`;
}

export const Route = createFileRoute('/feed.xml')({
	server: {
		handlers: {
			GET: async () => {
				try {
					const { items } = await listFeedPostsFn({ data: { limit: 20 } });
					return new Response(buildFeed(items), {
						headers: {
							'content-type': 'application/rss+xml; charset=utf-8',
							'cache-control': 'public, max-age=3600',
						},
					});
				} catch (error) {
					console.error('[feed] could not build feed:', error);
					return new Response('Service unavailable', { status: 503 });
				}
			},
		},
	},
});
