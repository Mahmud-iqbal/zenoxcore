/**
 * Client-safe blog domain types and pure helpers. Server modules and UI
 * components share these so database values never leak across the boundary
 * untyped, and dates always cross as ISO strings.
 */

export const POST_CATEGORY_VALUES = [
	'design',
	'development',
	'ai',
	'automation',
	'marketing',
	'growth',
	'company_news',
] as const;

export type PostCategory = (typeof POST_CATEGORY_VALUES)[number];

export const POST_CATEGORY_LABELS: Record<PostCategory, string> = {
	design: 'Design',
	development: 'Development',
	ai: 'AI',
	automation: 'Automation',
	marketing: 'Marketing',
	growth: 'Growth',
	company_news: 'Company news',
};

export const POST_CATEGORY_OPTIONS = POST_CATEGORY_VALUES.map((value) => ({
	value,
	label: POST_CATEGORY_LABELS[value],
}));

export const POST_STATUS_VALUES = ['draft', 'published'] as const;
export type PostStatus = (typeof POST_STATUS_VALUES)[number];

export const POST_STATUS_LABELS: Record<PostStatus, string> = {
	draft: 'Draft',
	published: 'Published',
};

export const POST_STATUS_OPTIONS = POST_STATUS_VALUES.map((value) => ({
	value,
	label: POST_STATUS_LABELS[value],
}));

/** All articles are published under the same editorial identity. */
export const BLOG_AUTHOR = {
	name: 'ZenoxCore Editorial Staff',
	role: 'Editor',
} as const;

export type FaqEntry = { q: string; a: string };
export type SourceEntry = { title: string; url: string };

/** Listing/card projection — the article body is never shipped to the client. */
export type PostSummary = {
	id: string;
	slug: string;
	title: string;
	excerpt: string | null;
	coverImage: string | null;
	coverImageAlt: string | null;
	category: PostCategory;
	tags: string[];
	featured: boolean;
	readingMinutes: number;
	/** When the post was created — used as its displayed date. */
	createdAt: string;
};

/** A full published article for the detail page. */
export type PostDetail = PostSummary & {
	/** Sanitized HTML rendered from the stored Markdown on the server. */
	bodyHtml: string;
	updatedAt: string;
	views: number;
	shortAnswer: string | null;
	keyTakeaways: string[];
	faqs: FaqEntry[];
	sources: SourceEntry[];
	speakable: boolean;
	reviewedBy: string | null;
	reviewedAt: string | null;
	metaTitle: string | null;
	metaDescription: string | null;
	canonicalUrl: string | null;
	ogImage: string | null;
	focusKeyword: string | null;
};

/** An approved guest comment, safe to render on a public article page. */
export type CommentView = {
	id: string;
	authorName: string;
	body: string;
	createdAt: string;
};

export type PostHeading = { id: string; text: string; level: 2 | 3 };

export type PaginatedPosts = {
	items: PostSummary[];
	total: number;
	page: number;
	perPage: number;
	totalPages: number;
};

/* ------------------------------ helpers -------------------------------- */

export function slugify(input: string): string {
	return input
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 160);
}

export function estimateReadingMinutes(markdown: string): number {
	const words = markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/[#*_>`~[\]()!-]/g, ' ')
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
}

export function deriveExcerpt(markdown: string): string | null {
	const text = markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[#*_>`~]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (!text) return null;
	return text.length <= 200 ? text : `${text.slice(0, 199).trimEnd()}…`;
}

export function formatPostDate(iso: string): string {
	return new Date(iso).toLocaleDateString('en-US', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		// Keep server and client in sync regardless of the visitor's timezone.
		timeZone: 'UTC',
	});
}

const HTML_ENTITIES: Record<string, string> = {
	'&amp;': '&',
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#39;': "'",
	'&apos;': "'",
	'&nbsp;': ' ',
};

function decodeEntities(value: string): string {
	return value.replace(
		/&(?:amp|lt|gt|quot|#39|apos|nbsp);/g,
		(match) => HTML_ENTITIES[match] ?? match,
	);
}

/** Pulls H2/H3 headings (with server-added IDs) out of rendered HTML. */
export function extractHeadings(html: string): PostHeading[] {
	const headings: PostHeading[] = [];
	const pattern = /<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;

	for (const match of html.matchAll(pattern)) {
		const level = Number(match[1]) as 2 | 3;
		const id = match[2];
		const text = decodeEntities(match[3].replace(/<[^>]+>/g, '')).trim();
		if (id && text) headings.push({ id, text, level });
	}

	return headings;
}

/** Normalize a JSON column into a typed array without trusting its shape. */
export function toFaqs(value: unknown): FaqEntry[] {
	if (!Array.isArray(value)) return [];
	return value
		.filter(
			(item): item is FaqEntry =>
				Boolean(item) &&
				typeof item === 'object' &&
				typeof (item as FaqEntry).q === 'string' &&
				typeof (item as FaqEntry).a === 'string',
		)
		.map((item) => ({ q: item.q, a: item.a }));
}

export function toSources(value: unknown): SourceEntry[] {
	if (!Array.isArray(value)) return [];
	return (
		value
			.filter(
				(item): item is SourceEntry =>
					Boolean(item) &&
					typeof item === 'object' &&
					typeof (item as SourceEntry).title === 'string' &&
					typeof (item as SourceEntry).url === 'string',
			)
			.map((item) => ({ title: item.title, url: item.url }))
			// Only http(s) links are safe to render as anchors or ship in SEO data.
			.filter((item) => /^https?:\/\//i.test(item.url))
	);
}
