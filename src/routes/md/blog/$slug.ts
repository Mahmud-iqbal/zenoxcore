// GET /md/blog/:slug — text/markdown mirror of a published post.
//
// AI answer engines get the clean structured source with zero chrome. Linked
// from every post's <head> (rel=alternate text/markdown) and from llms.txt.
// Published posts only; renamed slugs redirect permanently.
import { createFileRoute } from '@tanstack/react-router';
import { absoluteUrl } from '@/lib/seo';
import { getPublishedMarkdownFn } from '@/server/blog/functions';

function buildMarkdown(post: {
	title: string;
	slug: string;
	publishedAt: string | null;
	authorName: string | null;
	category: { name: string } | null;
	tags: string[];
	excerpt: string | null;
	keyTakeaways: string[];
	faq: { q: string; a: string }[];
	contentMd: string;
}): string {
	const front = [
		`# ${post.title}`,
		'',
		`- URL: ${absoluteUrl(`/blog/${post.slug}`)}`,
		...(post.publishedAt
			? [`- Published: ${post.publishedAt.slice(0, 10)}`]
			: []),
		...(post.authorName ? [`- Author: ${post.authorName}`] : []),
		...(post.category ? [`- Category: ${post.category.name}`] : []),
		...(post.tags.length > 0 ? [`- Tags: ${post.tags.join(', ')}`] : []),
		...(post.excerpt ? ['', `> ${post.excerpt}`] : []),
	];

	const takeaways =
		post.keyTakeaways.length > 0
			? ['', '## Key takeaways', '', ...post.keyTakeaways.map((t) => `- ${t}`)]
			: [];

	const faq =
		post.faq.length > 0
			? [
					'',
					'## Frequently asked questions',
					'',
					...post.faq.flatMap((item) => [`### ${item.q}`, '', item.a, '']),
				]
			: [];

	return [...front, ...takeaways, '', post.contentMd, ...faq].join('\n');
}

export const Route = createFileRoute('/md/blog/$slug')({
	server: {
		handlers: {
			GET: async ({ params }) => {
				try {
					const result = await getPublishedMarkdownFn({
						data: { slug: params.slug },
					});

					if (result.kind === 'redirect') {
						return new Response(null, {
							status: 301,
							headers: {
								location: absoluteUrl(`/md/blog/${result.toSlug}`),
								'x-robots-tag': 'noindex',
							},
						});
					}
					if (result.kind === 'missing') {
						return new Response('Not found', { status: 404 });
					}

					return new Response(buildMarkdown(result.post), {
						headers: {
							'content-type': 'text/markdown; charset=utf-8',
							// The HTML page is the canonical document; mirror URLs must
							// never appear in search indexes.
							'x-robots-tag': 'noindex',
							'cache-control': 'public, max-age=300',
						},
					});
				} catch (error) {
					console.error('[md] could not render markdown mirror:', error);
					return new Response('Service unavailable', { status: 503 });
				}
			},
		},
	},
});
