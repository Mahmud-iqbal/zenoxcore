import type { FaqEntry, SourceEntry } from './types';

export type CheckStatus = 'good' | 'warning' | 'bad';
export type ScoreGroupKey = 'seo' | 'aeo' | 'geo';

export type SeoCheck = {
	id: string;
	label: string;
	status: CheckStatus;
	detail: string;
	points: number;
	maxPoints: number;
};

export type ScoreGroup = {
	key: ScoreGroupKey;
	label: string;
	score: number;
	max: number;
	checks: SeoCheck[];
};

export type SeoScoreResult = {
	score: number;
	grade: 'good' | 'ok' | 'bad';
	groups: ScoreGroup[];
	problems: SeoCheck[];
	improvements: SeoCheck[];
	passed: number;
};

export type ScoreInput = {
	title: string;
	slug: string;
	excerpt: string;
	body: string;
	tags: string[];
	coverImage: string;
	coverImageAlt: string;
	focusKeyword: string;
	metaTitle: string;
	metaDescription: string;
	canonicalUrl: string;
	ogImage: string;
	shortAnswer: string;
	keyTakeaways: string[];
	faqs: FaqEntry[];
	speakable: boolean;
	authorName: string;
	authorRole: string;
	authorCredentials: string;
	authorSameAs: string[];
	reviewedBy: string;
	reviewedAt: string;
	sources: SourceEntry[];
};

const check = (
	id: string,
	label: string,
	status: CheckStatus,
	detail: string,
	maxPoints: number,
): SeoCheck => ({
	id,
	label,
	status,
	detail,
	maxPoints,
	// Integer points keep each group's displayed score adding up to the total.
	points:
		status === 'good'
			? maxPoints
			: status === 'warning'
				? Math.floor(maxPoints / 2)
				: 0,
});

const wordCount = (text: string) =>
	text
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/[#*_>`~[\]()!-]/g, ' ')
		.split(/\s+/)
		.filter(Boolean).length;

const stripMarkdown = (text: string) =>
	text
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[#*_>`~]/g, '')
		.replace(/\s+/g, ' ')
		.trim();

const domainOf = (url: string) => {
	try {
		return new URL(url).hostname.replace(/^www\./, '');
	} catch {
		return '';
	}
};

/** Deterministic, client-side SEO/AEO/GEO score for the editor sidebar. */
export function calculateSeoScore(input: ScoreInput): SeoScoreResult {
	const title = input.title.trim();
	const metaTitle = input.metaTitle.trim();
	const metaDescription = input.metaDescription.trim();
	const excerpt = input.excerpt.trim();
	const canonicalUrl = input.canonicalUrl.trim();
	const keyword = input.focusKeyword.trim().toLowerCase();
	const body = input.body;
	const plainBody = stripMarkdown(body);
	// The check copy says "first 100 words" — make the code match.
	const intro = plainBody.split(/\s+/).slice(0, 100).join(' ').toLowerCase();
	const words = wordCount(plainBody);
	const h2Count = (body.match(/^##\s+/gm) ?? []).length;
	const titleLower = title.toLowerCase();
	const metaTitleLower = metaTitle.toLowerCase();
	const metaDescriptionLower = metaDescription.toLowerCase();
	const answerWords = wordCount(input.shortAnswer);
	const validSources = input.sources.filter(
		(source) => /^https?:\/\//i.test(source.url) && source.title.trim(),
	);
	const domains = new Set(validSources.map((source) => domainOf(source.url)));

	const seoChecks: SeoCheck[] = [
		check(
			'title-length',
			'Title length',
			(metaTitle || title).length >= 30 && (metaTitle || title).length <= 60
				? 'good'
				: (metaTitle || title).length >= 15 && (metaTitle || title).length <= 75
					? 'warning'
					: 'bad',
			metaTitle || title
				? `${(metaTitle || title).length} characters. Aim for 30–60.`
				: 'Add a title between 30 and 60 characters.',
			5,
		),
		check(
			'meta-title',
			'SEO title',
			metaTitle.length >= 30 && metaTitle.length <= 60
				? 'good'
				: metaTitle.length > 0
					? 'warning'
					: 'bad',
			metaTitle
				? `${metaTitle.length} characters. Aim for 30–60.`
				: 'Add a custom SEO title (the page title is used otherwise).',
			4,
		),
		check(
			'meta-description',
			'Meta description',
			metaDescription.length >= 120 && metaDescription.length <= 160
				? 'good'
				: metaDescription.length >= 80
					? 'warning'
					: 'bad',
			metaDescription
				? `${metaDescription.length} characters. Aim for 120–160.`
				: 'Add a 120–160 character description for search snippets.',
			5,
		),
		check(
			'excerpt',
			'Article excerpt',
			excerpt.length >= 40 && excerpt.length <= 180
				? 'good'
				: excerpt.length > 0
					? 'warning'
					: 'bad',
			excerpt
				? `${excerpt.length} characters. Aim for 40–180.`
				: 'Add a short excerpt for listings and social previews.',
			2,
		),
		check(
			'canonical',
			'Canonical URL',
			!canonicalUrl || /^https?:\/\//i.test(canonicalUrl) ? 'good' : 'bad',
			canonicalUrl
				? 'Leave blank to use the article URL, or enter a full http(s) URL.'
				: 'Blank uses the article URL — usually correct.',
			2,
		),
		check(
			'focus-keyword',
			'Focus keyword',
			keyword ? 'good' : 'bad',
			keyword
				? `Tracking “${input.focusKeyword.trim()}”.`
				: 'Choose one focus keyword to optimize around.',
			4,
		),
		check(
			'keyword-placement',
			'Keyword in title & description',
			keyword &&
				(titleLower.includes(keyword) || metaTitleLower.includes(keyword)) &&
				metaDescriptionLower.includes(keyword)
				? 'good'
				: keyword &&
						(titleLower.includes(keyword) ||
							metaTitleLower.includes(keyword) ||
							metaDescriptionLower.includes(keyword))
					? 'warning'
					: 'bad',
			keyword
				? 'Use the keyword in the title (or SEO title) and meta description.'
				: 'Set a focus keyword first.',
			5,
		),
		check(
			'keyword-intro',
			'Keyword in the introduction',
			keyword && intro.includes(keyword) ? 'good' : 'bad',
			keyword
				? `Include “${input.focusKeyword.trim()}” in the first 100 words.`
				: 'Set a focus keyword first.',
			4,
		),
		check(
			'slug',
			'Clean URL slug',
			/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug.trim()) ? 'good' : 'bad',
			'Use lowercase words separated by single hyphens.',
			3,
		),
		check(
			'body-length',
			'Article length',
			words >= 600 ? 'good' : words >= 300 ? 'warning' : 'bad',
			`${words} words. Aim for at least 600 for in-depth coverage.`,
			4,
		),
		check(
			'headings',
			'Section headings',
			h2Count >= 2 ? 'good' : h2Count === 1 ? 'warning' : 'bad',
			`${h2Count} H2 headings. Use at least 2 to structure the article.`,
			3,
		),
		check(
			'image-alt',
			'Cover image & alt text',
			input.coverImage.trim() && input.coverImageAlt.trim()
				? 'good'
				: input.coverImage.trim() || input.ogImage.trim()
					? 'warning'
					: 'bad',
			input.coverImage.trim()
				? 'Describe the cover image for accessibility and image search.'
				: 'Add a cover image (or OG image) for social sharing.',
			3,
		),
	];

	const aeoChecks: SeoCheck[] = [
		check(
			'short-answer',
			'Direct answer',
			answerWords >= 40 && answerWords <= 80
				? 'good'
				: answerWords > 0
					? 'warning'
					: 'bad',
			answerWords
				? `${answerWords} words. Aim for 40–80 concise words.`
				: 'Write a 40–80 word answer for answer engines.',
			8,
		),
		check(
			'takeaways',
			'Key takeaways',
			input.keyTakeaways.filter(Boolean).length >= 3
				? 'good'
				: input.keyTakeaways.filter(Boolean).length > 0
					? 'warning'
					: 'bad',
			`${input.keyTakeaways.filter(Boolean).length} takeaways. Add at least 3.`,
			6,
		),
		check(
			'faq-count',
			'FAQ questions',
			input.faqs.length >= 3
				? 'good'
				: input.faqs.length > 0
					? 'warning'
					: 'bad',
			`${input.faqs.length} FAQs. Add at least 3 question/answer pairs.`,
			8,
		),
		check(
			'faq-format',
			'Question phrasing',
			input.faqs.length > 0 &&
				input.faqs.every((faq) => faq.q.trim().endsWith('?'))
				? 'good'
				: input.faqs.length > 0
					? 'warning'
					: 'bad',
			'End every question with a question mark.',
			4,
		),
		check(
			'speakable',
			'Speakable markup',
			input.speakable && input.shortAnswer.trim()
				? 'good'
				: input.speakable || input.shortAnswer.trim()
					? 'warning'
					: 'bad',
			input.speakable && input.shortAnswer.trim()
				? 'Answer and headings are marked as speakable.'
				: 'Enable speakable markup together with a short answer, so the marked answer region exists.',
			4,
		),
	];

	const geoChecks: SeoCheck[] = [
		check(
			'author',
			'Author identity',
			input.authorName.trim() && input.authorRole.trim() ? 'good' : 'warning',
			'Add an author name and role to build trust signals.',
			6,
		),
		check(
			'author-credentials',
			'Author credentials',
			input.authorCredentials.trim() || input.authorSameAs.length > 0
				? 'good'
				: 'bad',
			'Add credentials or profile links for the author.',
			5,
		),
		check(
			'review',
			'Reviewed by / date',
			input.reviewedBy.trim() && input.reviewedAt ? 'good' : 'bad',
			'Name a reviewer and date for accuracy-sensitive topics.',
			6,
		),
		check(
			'sources',
			'Cited sources',
			validSources.length >= 2
				? 'good'
				: validSources.length === 1
					? 'warning'
					: 'bad',
			`${validSources.length} valid sources. Cite at least 2 authoritative URLs.`,
			8,
		),
		check(
			'source-diversity',
			'Source diversity',
			domains.size >= 2 ? 'good' : 'warning',
			'Cite sources from at least 2 different domains.',
			3,
		),
		check(
			'tags',
			'Topic consistency',
			input.tags.filter(Boolean).length >= 3 ? 'good' : 'warning',
			'Use at least 3 tags so related content can be connected.',
			2,
		),
	];

	const rawGroups: {
		key: ScoreGroupKey;
		label: string;
		checks: SeoCheck[];
	}[] = [
		{ key: 'seo', label: 'SEO', checks: seoChecks },
		{ key: 'aeo', label: 'AEO', checks: aeoChecks },
		{ key: 'geo', label: 'GEO', checks: geoChecks },
	];

	const groups: ScoreGroup[] = rawGroups.map((group) => ({
		...group,
		max: group.checks.reduce((sum, item) => sum + item.maxPoints, 0),
		score: Math.round(group.checks.reduce((sum, item) => sum + item.points, 0)),
	}));

	const score = groups.reduce((sum, group) => sum + group.score, 0);
	const allChecks = groups.flatMap((group) => group.checks);

	return {
		score: Math.min(100, score),
		grade: score >= 70 ? 'good' : score >= 40 ? 'ok' : 'bad',
		groups,
		problems: allChecks.filter((item) => item.status === 'bad'),
		improvements: allChecks.filter((item) => item.status === 'warning'),
		passed: allChecks.filter((item) => item.status === 'good').length,
	};
}
