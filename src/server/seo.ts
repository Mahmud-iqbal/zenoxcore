import { toFaqs, toSources } from '@/components/pages/blog/types';
import { faqCategories } from '@/data/faq';
import { categories, flatItems, getServiceDetail } from '@/data/services';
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

export type FullSeoPost = SeoPost & {
	body: string;
	shortAnswer: string | null;
	keyTakeaways: string[];
	faqs: { q: string; a: string }[];
	sources: { title: string; url: string }[];
	authorName: string;
	reviewedBy: string | null;
	reviewedAt: string | null;
};

type SeoRow = {
	slug: string;
	title: string;
	excerpt: string | null;
	tags: string[];
	coverImage: string | null;
	publishedAt: Date | null;
	updatedAt: Date;
};

function toSeoPost(row: SeoRow): SeoPost {
	return {
		slug: row.slug,
		title: row.title,
		excerpt: row.excerpt,
		tags: row.tags,
		coverImage: row.coverImage,
		publishedAt: row.publishedAt?.toISOString() ?? null,
		updatedAt: row.updatedAt.toISOString(),
	};
}

const SEO_SELECT = {
	slug: true,
	title: true,
	excerpt: true,
	tags: true,
	coverImage: true,
	publishedAt: true,
	updatedAt: true,
} as const;

/** Published posts for sitemap.xml, RSS and llms.txt. */
export async function getSeoPosts(): Promise<SeoPost[]> {
	const posts = await db.post.findMany({
		where: { status: 'published' },
		orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
		select: SEO_SELECT,
	});

	return posts.map(toSeoPost);
}

/** Full published posts for the plain-text llms-full.txt reference. */
export async function getFullSeoPosts(): Promise<FullSeoPost[]> {
	const posts = await db.post.findMany({
		where: { status: 'published' },
		orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
		select: {
			...SEO_SELECT,
			body: true,
			shortAnswer: true,
			keyTakeaways: true,
			faqs: true,
			sources: true,
			authorName: true,
			reviewedBy: true,
			reviewedAt: true,
		},
	});

	return posts.map((post) => ({
		...toSeoPost(post),
		body: post.body,
		shortAnswer: post.shortAnswer,
		keyTakeaways: post.keyTakeaways,
		faqs: toFaqs(post.faqs),
		sources: toSources(post.sources),
		authorName: post.authorName,
		reviewedBy: post.reviewedBy,
		reviewedAt: post.reviewedAt?.toISOString() ?? null,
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

type Entry = {
	path: string;
	lastmod?: string;
	changefreq?: string;
	priority?: number;
	image?: string;
};

/** Full sitemap: static pages, services, work and published articles. */
export function renderSitemapXml(posts: SeoPost[]): string {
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
				`- [${post.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.excerpt ?? 'Article from the ZenoxCore studio.'} Topics: ${post.tags.join(', ') || 'general'}.`,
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
export function renderLlmsFullTxt(posts: FullSeoPost[]): string {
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

Metrics: ${project.metrics.map((metric) => `${metric.value} ${metric.label}`).join('; ')}.
Testimonial — ${project.testimonial.name}, ${project.testimonial.role}: "${project.testimonial.quote}"`,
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
				`Published: ${post.publishedAt ?? 'unknown'}`,
				`Updated: ${post.updatedAt}`,
				`Author: ${post.authorName}`,
				post.tags.length ? `Topics: ${post.tags.join(', ')}` : '',
				post.reviewedBy
					? `Reviewed by: ${post.reviewedBy}${post.reviewedAt ? ` (${post.reviewedAt})` : ''}`
					: '',
			]
				.filter(Boolean)
				.join('\n');
			const summary = post.excerpt ? `\n${post.excerpt}\n` : '';
			const answer = post.shortAnswer
				? `\nShort answer: ${post.shortAnswer}\n`
				: '';
			const takeaways = post.keyTakeaways.length
				? `\nKey takeaways:\n${post.keyTakeaways.map((item) => `- ${item}`).join('\n')}\n`
				: '';
			const questions = post.faqs.length
				? `\nQuestions:\n${post.faqs.map((item) => `- ${item.q} ${item.a}`).join('\n')}\n`
				: '';
			const sources = post.sources.length
				? `\nSources:\n${post.sources.map((item) => `- ${item.title}: ${item.url}`).join('\n')}\n`
				: '';

			return `### ${post.title}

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
