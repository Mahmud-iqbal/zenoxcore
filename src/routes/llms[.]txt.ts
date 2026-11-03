import { createFileRoute } from '@tanstack/react-router';
import { categories } from '@/data/services';
import { site } from '@/data/site';
import { absoluteUrl, indexablePages } from '@/lib/seo';

function buildLlmsTxt() {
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

## Services

${services}

## Contact

- Email: ${site.email}
- Contact page: ${absoluteUrl('/contact')}
- Website: ${absoluteUrl('/')}
`;
}

export const Route = createFileRoute('/llms.txt')({
	server: {
		handlers: {
			GET: () =>
				new Response(buildLlmsTxt(), {
					headers: {
						'content-type': 'text/plain; charset=utf-8',
						'cache-control': 'public, max-age=3600',
					},
				}),
		},
	},
});
