import type { FileRouteTypes } from '@/routeTree.gen';

export interface NavItem {
	title: string;
	/** Navigation target, passed straight to `<Link to>`. */
	href: FileRouteTypes['to'] | '/services/$slug';
	description?: string;
	params?: { slug: string };
}

/** Primary navigation shown in the header. */
export const mainNav: NavItem[] = [
	{
		title: 'Home',
		href: '/',
	},
	{
		title: 'Services',
		href: '/services',
		description: 'Web, mobile and design',
	},
	{
		title: 'Work',
		href: '/work',
		description: 'Selected client projects',
	},
	{
		title: 'About',
		href: '/about',
		description: 'The team behind the work',
	},
	{
		title: 'Blog',
		href: '/blog',
		description: 'Insights and updates',
	},
];

/** Company links shown in the footer. */
export const companyNav: NavItem[] = [
	{
		title: 'About',
		href: '/about',
	},
	{
		title: 'Work',
		href: '/work',
	},
	{
		title: 'Blog',
		href: '/blog',
	},
	{
		title: 'Contact',
		href: '/contact',
	},
];

/** Individual service pages shown in the footer. */
export const serviceNav: NavItem[] = [
	{
		title: 'Web Development',
		href: '/services/$slug',
		params: { slug: 'web-development' },
		description: 'Websites and web apps built to load fast, rank and convert.',
	},
	{
		title: 'Digital Marketing',
		href: '/services/$slug',
		params: { slug: 'digital-marketing' },
		description:
			'Digital marketing services that help your business reach and convert customers.',
	},
	{
		title: 'SEO & Growth',
		href: '/services/$slug',
		params: { slug: 'seo-growth' },
		description:
			'Technical audits and content strategy that turn search traffic into customers.',
	},
	{
		title: 'All services',
		href: '/services',
	},
];

/** Legal links shown in the footer bottom bar. */
export const legalNav: NavItem[] = [
	{
		title: 'Privacy Policy',
		href: '/privacy',
	},
	{
		title: 'Terms of Service',
		href: '/terms',
	},
];
