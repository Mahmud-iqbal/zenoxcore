import { site } from '@/data/site';

export const SITE_URL = site.url.replace(/\/$/, '');
export const SITE_NAME = site.name;
export const SITE_SLOGAN = site.slogan;
export const SITE_DESCRIPTION = site.description;

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Absolute URL for a site path, used by canonicals, sitemaps and schema. */
export function absoluteUrl(path = '/'): string {
	return new URL(path, SITE_URL).toString();
}

/** Public pages that should appear in the sitemap and the llms.txt index. */
export const indexablePages = [
	{ path: '/', name: 'Home' },
	{ path: '/services', name: 'Services' },
	{ path: '/blog', name: 'Blog' },
	{ path: '/work', name: 'Our work' },
	{ path: '/about', name: 'About us' },
	{ path: '/contact', name: 'Contact' },
	{ path: '/privacy', name: 'Privacy Policy' },
	{ path: '/terms', name: 'Terms of Service' },
] as const;

type PageMeta = {
	title: string;
	description: string;
	/** Site-relative path, e.g. `/services`. Used for the canonical URL. */
	path: string;
	type?: 'website' | 'article';
	/** Keep thin or private pages out of search indexes. */
	noindex?: boolean;
	/** Absolute image URL override; the root route supplies a default. */
	image?: string;
	imageAlt?: string;
	/** Absolute URL override when this content is canonical elsewhere. */
	canonical?: string;
};

/**
 * Page-level metadata. The root route supplies site-wide defaults (image,
 * locale, site name); these tags override them per page.
 */
export function seo({
	title,
	description,
	path,
	type = 'website',
	noindex = false,
	image,
	imageAlt,
	canonical,
}: PageMeta) {
	const url = absoluteUrl(path);

	return {
		meta: [
			{ title },
			{ name: 'description', content: description },
			{
				name: 'robots',
				content: noindex
					? 'noindex, nofollow'
					: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
			},
			{ property: 'og:type', content: type },
			{ property: 'og:title', content: title },
			{ property: 'og:description', content: description },
			{ property: 'og:url', content: url },
			...(image
				? [
						{ property: 'og:image', content: image },
						...(imageAlt
							? [{ property: 'og:image:alt', content: imageAlt }]
							: []),
					]
				: []),
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:title', content: title },
			{ name: 'twitter:description', content: description },
			...(image ? [{ name: 'twitter:image', content: image }] : []),
		],
		links: [{ rel: 'canonical', href: canonical ?? url }],
	};
}

/**
 * Inline JSON-LD block for TanStack Router's `head().scripts`. Escaping `<`
 * keeps the payload safe if a string ever contains `</script>`.
 */
export function jsonLd(schema: Record<string, unknown>) {
	return {
		type: 'application/ld+json',
		children: JSON.stringify(schema).replaceAll('<', '\\u003c'),
	};
}

export function organizationSchema(knowsAbout: string[] = []) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': ORGANIZATION_ID,
		name: site.name,
		alternateName: site.alternateName,
		url: SITE_URL,
		slogan: site.slogan,
		description: site.description,
		email: site.email,
		logo: {
			'@type': 'ImageObject',
			url: absoluteUrl('/icon-512.png'),
		},
		image: absoluteUrl('/og.png'),
		sameAs: Object.values(site.socials),
		knowsAbout,
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'sales',
			email: site.email,
			availableLanguage: 'English',
		},
	};
}

export function websiteSchema() {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		url: SITE_URL,
		name: site.name,
		alternateName: site.alternateName,
		description: site.description,
		inLanguage: 'en',
		publisher: { '@id': ORGANIZATION_ID },
	};
}

export function serviceSchema({
	name,
	slug,
	description,
	offerings = [],
}: {
	name: string;
	slug: string;
	description: string;
	offerings?: string[];
}) {
	const url = absoluteUrl(`/services/${slug}`);

	return {
		'@context': 'https://schema.org',
		'@type': 'Service',
		'@id': `${url}#service`,
		name,
		serviceType: name,
		description,
		url,
		mainEntityOfPage: url,
		provider: { '@id': ORGANIZATION_ID },
		areaServed: { '@type': 'Place', name: 'Worldwide' },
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

/** Case-study structured data for a public work project. */
export function creativeWorkSchema({
	id,
	title,
	description,
	image,
	category,
	datePublished,
	dateModified,
}: {
	id: number;
	title: string;
	description?: string;
	image?: string | null;
	category?: string;
	datePublished: string;
	dateModified: string;
}) {
	const url = absoluteUrl(`/work/${id}`);

	return {
		'@context': 'https://schema.org',
		'@type': 'CreativeWork',
		'@id': `${url}#work`,
		name: title,
		...(description ? { description } : {}),
		url,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		inLanguage: 'en',
		...(image ? { image } : {}),
		...(category ? { about: category, genre: category } : {}),
		datePublished,
		dateModified,
		creator: { '@id': ORGANIZATION_ID },
		publisher: { '@id': ORGANIZATION_ID },
	};
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: trail.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: absoluteUrl(item.path),
		})),
	};
}

export function serviceListSchema(services: { name: string; slug: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: `${site.name} services`,
		itemListElement: services.map((service, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: service.name,
			url: absoluteUrl(`/services/${service.slug}`),
		})),
	};
}

export function faqSchema(items: { q: string; a: string }[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: items.map(({ q, a }) => ({
			'@type': 'Question',
			name: q,
			acceptedAnswer: { '@type': 'Answer', text: a },
		})),
	};
}

/** Blog index structured data: the collection plus the posts on this page. */
export function blogSchema({
	name,
	description,
	posts,
}: {
	name: string;
	description: string;
	posts: {
		title: string;
		slug: string;
		excerpt: string | null;
		publishedAt: string | null;
	}[];
}) {
	const url = absoluteUrl('/blog');

	return {
		'@context': 'https://schema.org',
		'@type': 'Blog',
		'@id': `${url}#blog`,
		name,
		description,
		url,
		inLanguage: 'en',
		publisher: { '@id': ORGANIZATION_ID },
		blogPost: posts.map((post) => ({
			'@type': 'BlogPosting',
			headline: post.title,
			url: absoluteUrl(`/blog/${post.slug}`),
			...(post.excerpt ? { description: post.excerpt } : {}),
			...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
		})),
	};
}

/** Article structured data for a single blog post. */
export function blogPostingSchema({
	title,
	description,
	slug,
	publishedAt,
	updatedAt,
	authorName,
	image,
	imageAlt,
	keywords,
	section,
	takeaways,
}: {
	title: string;
	description?: string;
	slug: string;
	publishedAt: string | null;
	updatedAt: string;
	authorName: string | null;
	image: string | null;
	imageAlt: string | null;
	keywords: string[];
	section: string | null;
	takeaways: string[];
}) {
	const url = absoluteUrl(`/blog/${slug}`);

	return {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${url}#article`,
		headline: title,
		...(description ? { description } : {}),
		url,
		mainEntityOfPage: { '@type': 'WebPage', '@id': url },
		isPartOf: { '@id': `${absoluteUrl('/blog')}#blog` },
		inLanguage: 'en',
		...(image
			? {
					image: [
						{
							'@type': 'ImageObject',
							url: image,
							...(imageAlt ? { caption: imageAlt } : {}),
						},
					],
				}
			: {}),
		...(publishedAt ? { datePublished: publishedAt } : {}),
		dateModified: updatedAt,
		author: {
			'@type': 'Person',
			name: authorName || site.name,
		},
		publisher: { '@id': ORGANIZATION_ID },
		...(keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
		...(section ? { articleSection: section } : {}),
		...(takeaways.length > 0 ? { abstract: takeaways.join(' ') } : {}),
	};
}
