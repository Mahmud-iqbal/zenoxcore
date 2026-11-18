import { site } from '@/lib/site';

export const SITE_URL = site.url.replace(/\/$/, '');
export const SITE_NAME = site.name;

export const absoluteUrl = (path: string) => {
	// Cover images, OG overrides and canonical overrides may already be absolute.
	if (/^https?:\/\//i.test(path)) return path;
	return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

export const indexablePages = [
	{ name: 'Home', path: '/' },
	{ name: 'Services', path: '/services' },
	{ name: 'Work', path: '/work' },
	{ name: 'About', path: '/about' },
	{ name: 'FAQ', path: '/faq' },
	{ name: 'Contact', path: '/contact' },
	{ name: 'Terms of Service', path: '/terms' },
	{ name: 'Privacy Policy', path: '/privacy' },
	{ name: 'Blog', path: '/blog' },
];

type PageSeoOptions = {
	title: string;
	description: string;
	path: string;
	image?: string;
	type?: 'website' | 'article';
	noindex?: boolean;
	keywords?: string[];
	author?: string;
	schema?: Record<string, unknown>[];
};

/** Inline JSON-LD block for TanStack Router's `head().scripts`. */
export function jsonLd(schema: Record<string, unknown>) {
	return {
		type: 'application/ld+json',
		children: JSON.stringify(schema).replace(/</g, '\\u003c'),
	};
}

/** Build head metadata (title, description, Open Graph, Twitter, canonical, JSON-LD). */
export function pageSeo({
	title,
	description,
	path,
	image,
	type = 'website',
	noindex = false,
	keywords = [],
	author,
	schema = [],
}: PageSeoOptions) {
	const url = absoluteUrl(path);
	const ogImage = absoluteUrl(image ?? '/og.png');

	return {
		meta: [
			{ title },
			{ name: 'description', content: description },
			{
				name: 'robots',
				content: noindex ? 'noindex, nofollow' : 'index, follow',
			},
			...(keywords.filter(Boolean).length
				? [{ name: 'keywords', content: keywords.filter(Boolean).join(', ') }]
				: []),
			{ name: 'author', content: author || SITE_NAME },
			{ name: 'publisher', content: SITE_NAME },
			{ property: 'og:type', content: type },
			{ property: 'og:site_name', content: SITE_NAME },
			{ property: 'og:title', content: title },
			{ property: 'og:description', content: description },
			{ property: 'og:url', content: url },
			{ property: 'og:image', content: ogImage },
			{ property: 'og:image:width', content: '1200' },
			{ property: 'og:image:height', content: '630' },
			{
				property: 'og:image:alt',
				content: title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`,
			},
			{ property: 'og:locale', content: 'en_US' },
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:title', content: title },
			{ name: 'twitter:description', content: description },
			{ name: 'twitter:image', content: ogImage },
			{ name: 'twitter:creator', content: '@zenoxcore' },
		],
		links: [
			{ rel: 'canonical', href: url },
			{
				rel: 'sitemap',
				type: 'application/xml',
				href: absoluteUrl('/sitemap.xml'),
			},
		],
		scripts: [
			jsonLd({
				'@context': 'https://schema.org',
				'@type': 'WebPage',
				'@id': `${url}#webpage`,
				name: title,
				description,
				url,
				inLanguage: 'en',
				isPartOf: {
					'@type': 'WebSite',
					name: SITE_NAME,
					url: SITE_URL,
				},
				about: {
					'@type': 'Organization',
					name: SITE_NAME,
					url: SITE_URL,
				},
			}),
			...schema.map(jsonLd),
		],
	};
}

export function organizationSchema() {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': absoluteUrl('/#organization'),
		name: SITE_NAME,
		alternateName: 'Zenox Core',
		url: SITE_URL,
		description:
			'ZenoxCore is a digital agency for web development, custom software, AI services, automation and digital marketing.',
		email: site.email,
		logo: absoluteUrl('/logo.png'),
		sameAs: Object.values(site.socials),
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'sales',
			email: site.email,
			availableLanguage: ['en'],
		},
	};
}

/** WebSite node with a sitelinks searchbox backed by the blog's `q` filter. */
export function websiteSchema() {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': absoluteUrl('/#website'),
		name: SITE_NAME,
		url: SITE_URL,
		inLanguage: 'en',
		publisher: { '@id': absoluteUrl('/#organization') },
		potentialAction: {
			'@type': 'SearchAction',
			target: {
				'@type': 'EntryPoint',
				urlTemplate: `${SITE_URL}/blog?q={search_term_string}`,
			},
			'query-input': 'required name=search_term_string',
		},
	};
}

export function localBusinessSchema() {
	return {
		'@context': 'https://schema.org',
		'@type': 'ProfessionalService',
		name: SITE_NAME,
		url: SITE_URL,
		description: 'Complete digital solutions at the core.',
		email: site.email,
		areaServed: 'Worldwide',
	};
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}

export function itemListSchema(
	items: { name: string; path: string; description?: string }[],
) {
	return {
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			url: absoluteUrl(item.path),
			...(item.description ? { description: item.description } : {}),
		})),
	};
}

export function serviceSchema({
	name,
	slug,
	description,
	offerings,
}: {
	name: string;
	slug: string;
	description: string;
	offerings: string[];
}) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Service',
		name,
		description,
		url: absoluteUrl(`/services/${slug}`),
		provider: {
			'@type': 'Organization',
			name: SITE_NAME,
			url: SITE_URL,
		},
		areaServed: 'Worldwide',
		hasOfferCatalog: {
			'@type': 'OfferCatalog',
			name: `${name} services`,
			itemListElement: offerings.map((item) => ({
				'@type': 'Offer',
				itemOffered: { '@type': 'Service', name: item },
			})),
		},
	};
}

export function faqPageSchema(items: { q: string; a: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map((item) => ({
			'@type': 'Question',
			name: item.q,
			acceptedAnswer: { '@type': 'Answer', text: item.a },
		})),
	};
}

/** Rich BlogPosting graph with AEO/GEO signals from the editor fields. */
export function blogPostingSchema({
	title,
	description,
	path,
	image,
	datePublished,
	dateModified,
	section,
	tags,
	authorName,
	authorRole,
	authorCredentials,
	authorSameAs,
	reviewedBy,
	sources,
	speakable,
}: {
	title: string;
	description: string;
	path: string;
	image?: string | null;
	datePublished?: string | null;
	dateModified?: string;
	section?: string;
	tags: string[];
	authorName: string;
	authorRole?: string | null;
	authorCredentials?: string | null;
	authorSameAs?: string[];
	reviewedBy?: string | null;
	reviewedAt?: string | null;
	sources?: { title: string; url: string }[];
	speakable?: boolean;
}) {
	const articleUrl = absoluteUrl(path);

	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${articleUrl}#article`,
		headline: title,
		description,
		url: articleUrl,
		mainEntityOfPage: articleUrl,
		inLanguage: 'en',
		isAccessibleForFree: true,
		...(image ? { image: absoluteUrl(image) } : {}),
		...(datePublished ? { datePublished } : {}),
		...(dateModified ? { dateModified } : {}),
		...(section ? { articleSection: section } : {}),
		...(tags.length ? { keywords: tags.join(', ') } : {}),
		author: {
			'@type': 'Person',
			name: authorName,
			...(authorRole ? { jobTitle: authorRole } : {}),
			...(authorCredentials ? { description: authorCredentials } : {}),
			...(authorSameAs?.length ? { sameAs: authorSameAs } : {}),
		},
		publisher: {
			'@type': 'Organization',
			name: SITE_NAME,
			url: SITE_URL,
		},
		...(reviewedBy
			? { reviewedBy: { '@type': 'Person', name: reviewedBy } }
			: {}),
		...(speakable
			? {
					speakable: {
						'@type': 'SpeakableSpecification',
						cssSelector: ['.answer-card', 'h1', 'h2'],
					},
				}
			: {}),
		...(sources?.length
			? {
					citation: sources.map((source) => ({
						'@type': 'CreativeWork',
						name: source.title,
						url: source.url,
					})),
				}
			: {}),
	};
}

export function articleSchema({
	title,
	description,
	path,
	image,
	datePublished,
}: {
	title: string;
	description: string;
	path: string;
	image?: string;
	datePublished?: string;
}) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: title,
		description,
		url: absoluteUrl(path),
		...(image ? { image: absoluteUrl(image) } : {}),
		...(datePublished ? { datePublished } : {}),
		author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
		publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
	};
}
