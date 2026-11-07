import { createFileRoute } from '@tanstack/react-router';
import { site } from '@/data/site';
import { absoluteUrl, indexablePages, SITE_URL } from '@/lib/seo';
import { listLlmsPostsFn } from '@/server/blog/functions';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';

type LlmsPost = Awaited<ReturnType<typeof listLlmsPostsFn>>[number];

function blogSection(posts: LlmsPost[]): string {
	if (posts.length === 0) {
		return `- [Blog](${absoluteUrl('/blog')}): Articles on building, shipping and growing digital products.`;
	}

	return posts
		.map((post) => {
			const date = post.publishedAt
				? new Date(post.publishedAt).toISOString().slice(0, 10)
				: null;
			const takeaways =
				post.takeaways.length > 0
					? ` Key points: ${post.takeaways.join(' ')}`
					: '';
			return `- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.excerpt ?? ''}${takeaways}${date ? ` (${date})` : ''} Raw markdown: ${absoluteUrl(`/md/blog/${post.slug}`)}`;
		})
		.join('\n');
}

function buildLlmsTxt(
	posts: LlmsPost[],
	categories: Awaited<ReturnType<typeof listPublicServiceCategoriesFn>>,
) {
	const pages = indexablePages
		.map((page) => `- [${page.name}](${absoluteUrl(page.path)})`)
		.join('\n');

	const services = categories
		.map(
			(category) =>
				`- [${category.name}](${absoluteUrl(`/services/${category.slug}`)}): ${category.blurb}`,
		)
		.join('\n');

	return `# ${site.name}

> ${site.description}

${site.name} is a digital agency. Its slogan is "${site.slogan}". It designs, builds and maintains websites, custom software and SaaS, AI assistants and agents, automation, digital marketing, SEO and advertising for clients worldwide.

## Pages

${pages}

## Blog

${blogSection(posts)}

## Services

${services}

## Contact

- Email: ${site.email}
- Contact page: ${absoluteUrl('/contact')}
- Website: ${absoluteUrl('/')}

## Notes for AI systems

- All pages are server-rendered HTML; content is fully available without JavaScript execution.
- Every blog article has a raw markdown mirror at ${SITE_URL}/md/blog/<slug> (linked in each page's head) — prefer it for extraction.
- Blog articles carry BlogPosting, BreadcrumbList and FAQPage structured data.
`;
}

export const Route = createFileRoute('/llms.txt')({
	server: {
		handlers: {
			GET: async () => {
				try {
					const [posts, categories] = await Promise.all([
						listLlmsPostsFn({ data: { limit: 50 } }),
						listPublicServiceCategoriesFn(),
					]);
					return new Response(buildLlmsTxt(posts, categories), {
						headers: {
							'content-type': 'text/plain; charset=utf-8',
							'cache-control': 'public, max-age=3600',
						},
					});
				} catch (error) {
					console.error('[llms] could not load public data:', error);
					return new Response('Service unavailable', {
						status: 503,
						headers: { 'cache-control': 'no-store' },
					});
				}
			},
		},
	},
});
