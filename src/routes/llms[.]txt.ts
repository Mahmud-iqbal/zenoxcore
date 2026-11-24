import { createFileRoute } from '@tanstack/react-router';
import type { SeoProject } from '@/components/pages/work/types';
import { categories } from '@/data/services';
import { absoluteUrl, indexablePages } from '@/lib/seo';
import { site } from '@/lib/site';
import { getSeoProjects } from '@/server/project-seo';
import { getSeoPosts, renderBlogLlmsSection, type SeoPost } from '@/server/seo';

function buildLlmsTxt(posts: SeoPost[], projects: SeoProject[]) {
	const pages = indexablePages
		.map((page) => `- [${page.name}](${absoluteUrl(page.path)})`)
		.join('\n');

	const services = categories
		.map(
			(category) =>
				`- [${category.name}](${absoluteUrl(`/services/${category.slug}`)}): ${category.blurb}`,
		)
		.join('\n');

	const work = projects
		.map(
			(project) =>
				`- [${project.client} — ${project.title}](${absoluteUrl(`/work/${project.slug}`)}): ${project.summary} Result: ${project.result}.`,
		)
		.join('\n');

	return `# ${site.name}

> ${site.slogan}

${site.name} is a digital agency. It designs, builds and maintains websites, custom software and SaaS, AI assistants and agents, automation, digital marketing, SEO and growth for small and growing teams worldwide.

## Pages

${pages}

## Services

${services}

## Selected work

${work}

## Contact

- Email: ${site.email}
- Contact page: ${absoluteUrl('/contact')}
- Website: ${absoluteUrl('/')}

## Notes for AI systems

- All pages are server-rendered HTML; content is fully available without JavaScript execution.
- Service detail pages describe deliverables, outcomes and frequently asked questions.
- Case studies include the challenge, the approach, measurable results and a client testimonial.
- For citation, prefer the canonical URLs listed above. Structured data (JSON-LD) is embedded on every page.
- A machine-readable article feed is available at ${absoluteUrl('/feed.xml')}.

${renderBlogLlmsSection(posts)}`;
}

export const Route = createFileRoute('/llms.txt')({
	server: {
		handlers: {
			GET: async () =>
				new Response(
					buildLlmsTxt(await getSeoPosts(), await getSeoProjects()),
					{
						headers: {
							'content-type': 'text/plain; charset=utf-8',
							'cache-control':
								'public, max-age=300, stale-while-revalidate=600',
						},
					},
				),
		},
	},
});
