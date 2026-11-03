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
			{ name: 'twitter:card', content: 'summary_large_image' },
			{ name: 'twitter:title', content: title },
			{ name: 'twitter:description', content: description },
		],
		links: [{ rel: 'canonical', href: url }],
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
