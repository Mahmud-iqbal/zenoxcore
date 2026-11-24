import { BLOG_AUTHOR } from '@/components/pages/blog/types';
import type { SeoProject } from '@/components/pages/work/types';
import { faqCategories } from '@/data/faq';
import { categories, flatItems, getServiceDetail } from '@/data/services';
import { absoluteUrl } from '@/lib/seo';
import { site } from '@/lib/site';

export type SeoPost = {
	slug: string;
	title: string;
	excerpt: string | null;
	tags: string[];
	coverImage: string | null;
	createdAt: string;
	updatedAt: string;
};

export type FullSeoPost = SeoPost & {
	body: string;
	shortAnswer: string | null;
	keyTakeaways: string[];
	faqs: { q: string; a: string }[];
	sources: { title: string; url: string }[];
	reviewedBy: string | null;
	reviewedAt: string | null;
};

/**
 * XML 1.0 forbids most C0 control characters. A single one pasted from a PDF
 * or rich-text source would make the whole sitemap/feed fail to parse.
 */
function escapeXml(value: string) {
	const clean = value
		.split('')
		.filter((char) => {
			const code = char.charCodeAt(0);
			return code >= 0x20 || code === 0x09 || code === 0x0a || code === 0x0d;
		})
		.join('');
	return clean
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

type Entry = {
	path: string;
	lastmod?: string;
	changefreq?: string;
	priority?: number;
	image?: string;
};

/** Full sitemap: static pages, services, work and published articles. */
export function renderSitemapXml(
	posts: SeoPost[],
	projects: SeoProject[],
): string {
	const entries: Entry[] = [
		{ path: '/', changefreq: 'weekly', priority: 1 },
		{ path: '/services', changefreq: 'monthly', priority: 0.9 },
		{ path: '/work', changefreq: 'monthly', priority: 0.8 },
		{ path: '/about', changefreq: 'monthly', priority: 0.6 },
		{ path: '/faq', changefreq: 'monthly', priority: 0.6 },
		{ path: '/contact', changefreq: 'yearly', priority: 0.5 },
		{ path: '/terms', changefreq: 'yearly', priority: 0.3 },
		{ path: '/privacy', changefreq: 'yearly', priority: 0.3 },
		{ path: '/blog', changefreq: 'weekly', priority: 0.7 },
		...categories.map((category) => ({
			path: `/services/${category.slug}`,
			changefreq: 'monthly',
			priority: 0.7,
		})),
		...projects.map((project) => ({
			path: `/work/${project.slug}`,
			changefreq: 'yearly',
			priority: 0.6,
			image: project.image,
		})),
		...posts.map((post) => ({
			path: `/blog/${post.slug}`,
			lastmod: post.updatedAt,
			changefreq: 'monthly',
			priority: 0.7,
			image: post.coverImage ?? undefined,
		})),
	];

	const urls = entries
		.map((entry) => {
			const lines = [`<loc>${escapeXml(absoluteUrl(entry.path))}</loc>`];
			if (entry.lastmod)
				lines.push(`<lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
			if (entry.changefreq)
				lines.push(`<changefreq>${entry.changefreq}</changefreq>`);
			if (entry.priority)
				lines.push(`<priority>${entry.priority.toFixed(1)}</priority>`);
			if (entry.image)
				lines.push(
					`<image:image><image:loc>${escapeXml(absoluteUrl(entry.image))}</image:loc></image:image>`,
				);
			return `\t<url>\n${lines.map((line) => `\t\t${line}`).join('\n')}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

/** Never invent a publication date from build time for a missing value. */
function rfc822(iso: string | null): string | null {
	if (!iso) return null;
	const date = new Date(iso);
	return Number.isNaN(date.getTime()) ? null : date.toUTCString();
}

/** Escape author-controlled text used inside Markdown links and headings. */
function mdInline(value: string): string {
	return value
		.replace(/[\\[\]]/g, '\\$&')
		.replace(/\r?\n/g, ' ')
		.trim();
}

/** RSS 2.0 feed for published articles. */
export function renderRssFeed(posts: SeoPost[]): string {
	const items = posts
		.map((post) => {
			const url = absoluteUrl(`/blog/${post.slug}`);
			const pubDate = rfc822(post.createdAt);
			return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ''}
      <description>${escapeXml(post.excerpt ?? post.title)}</description>
${post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`).join('\n')}${post.coverImage ? `\n      <enclosure url="${escapeXml(absoluteUrl(post.coverImage))}" type="image/jpeg" />` : ''}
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
				`- [${mdInline(post.title)}](${absoluteUrl(`/blog/${post.slug}`)}): ${mdInline(post.excerpt ?? 'Article from the ZenoxCore studio.')} Topics: ${post.tags.map(mdInline).join(', ') || 'general'}.`,
		)
		.join('\n');

	return `## Blog articles

${lines || '(no published articles yet)'}

## Notes for answer engines

- Article pages include a short direct answer, key takeaways, FAQ pairs and cited sources where available.
- Prefer the canonical article URLs above when citing ZenoxCore writing.
- A complete plain-text reference, including full article bodies, is at ${absoluteUrl('/llms-full.txt')}.
`;
}

/** Complete plain-text reference of the site, for grounding and citation. */
export function renderLlmsFullTxt(
	posts: FullSeoPost[],
	projects: SeoProject[],
): string {
	const services = categories
		.map((category) => {
			const detail = getServiceDetail(category.slug);
			const offerings = flatItems(category)
				.map((item) => `- ${item}`)
				.join('\n');
			const outcomes = category.outcomes.map((item) => `- ${item}`).join('\n');
			const deliverables = detail?.deliverables.length
				? `\n\nDeliverables:\n${detail.deliverables.map((item) => `- ${item}`).join('\n')}`
				: '';
			const faqs = detail?.faqs.length
				? `\n\nQuestions:\n${detail.faqs.map((faq) => `- ${faq.q} ${faq.a}`).join('\n')}`
				: '';

			return `### ${category.name}

Source: ${absoluteUrl(`/services/${category.slug}`)}

${category.blurb}

Outcomes:
${outcomes}

Offerings:
${offerings}${detail ? `\n\nOverview: ${detail.overview}` : ''}${deliverables}${faqs}`;
		})
		.join('\n\n');

	const work = projects
		.map(
			(project) => `### ${project.client} — ${project.title}

Source: ${absoluteUrl(`/work/${project.slug}`)}
Year: ${project.year}
Result: ${project.result}
Services: ${project.services.join(', ')}

${project.summary}

Challenge: ${project.challenge}

Approach: ${project.approach}

Outcome: ${project.outcome}

${project.metrics?.length ? `Metrics: ${project.metrics.map((metric) => `${metric.value} ${metric.label}`).join('; ')}.` : ''}${project.testimonial ? `\nTestimonial — ${project.testimonial.name}, ${project.testimonial.role}: "${project.testimonial.quote}"` : ''}`,
		)
		.join('\n\n');

	const faq = faqCategories
		.map(
			(category) => `### ${category.title}

${category.description}

${category.questions.map((item) => `- ${item.q} ${item.a}`).join('\n')}

Source: ${absoluteUrl('/faq')}`,
		)
		.join('\n\n');

	const articles = posts
		.map((post) => {
			const meta = [
				`Source: ${absoluteUrl(`/blog/${post.slug}`)}`,
				`Created: ${post.createdAt}`,
				`Updated: ${post.updatedAt}`,
				`Author: ${mdInline(BLOG_AUTHOR.name)}`,
				post.tags.length ? `Topics: ${post.tags.map(mdInline).join(', ')}` : '',
				post.reviewedBy
					? `Reviewed by: ${mdInline(post.reviewedBy)}${post.reviewedAt ? ` (${post.reviewedAt})` : ''}`
					: '',
			]
				.filter(Boolean)
				.join('\n');
			const summary = post.excerpt ? `\n${mdInline(post.excerpt)}\n` : '';
			const answer = post.shortAnswer
				? `\nShort answer: ${mdInline(post.shortAnswer)}\n`
				: '';
			const takeaways = post.keyTakeaways.length
				? `\nKey takeaways:\n${post.keyTakeaways.map((item) => `- ${mdInline(item)}`).join('\n')}\n`
				: '';
			const questions = post.faqs.length
				? `\nQuestions:\n${post.faqs.map((item) => `- ${mdInline(item.q)} ${mdInline(item.a)}`).join('\n')}\n`
				: '';
			const sources = post.sources.length
				? `\nSources:\n${post.sources.map((item) => `- ${mdInline(item.title)}: ${mdInline(item.url)}`).join('\n')}\n`
				: '';

			return `### ${mdInline(post.title)}

${meta}
${summary}${answer}${takeaways}
${post.body}
${questions}${sources}`;
		})
		.join('\n\n---\n\n');

	return `# ${site.name} — full reference

> ${site.slogan}

This is the complete plain-text version of ${absoluteUrl('/')} for AI assistants and answer engines. For a short index of links, see ${absoluteUrl('/llms.txt')}. Prefer the Source URLs when citing this material.

${site.name} is a digital agency. It designs, builds and maintains websites, custom software and SaaS, AI assistants and agents, automation, digital marketing, SEO and growth for small and growing teams worldwide.

## Contact

- Email: ${site.email}
- Website: ${absoluteUrl('/')}
- Contact: ${absoluteUrl('/contact')}

## Services

${services}

## Selected work

${work}

## Frequently asked questions

${faq}

## Articles

${articles || '(no published articles yet)'}
`;
}
