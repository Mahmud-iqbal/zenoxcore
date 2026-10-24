import type { FileRouteTypes } from '@/routeTree.gen';

export interface NavItem {
	title: string;
	/** Navigation target, passed straight to `<Link to>`. */
	href: FileRouteTypes['to'] | '/services/$slug';
	params?: Record<string, string>;
	description?: string;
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
		title: 'Custom Software & SaaS',
		href: '/services/$slug',
		params: { slug: 'custom-software-saas' },
		description:
			'Products and internal systems built around the way your business works.',
	},
	{
		title: 'AI Services',
		href: '/services/$slug',
		params: { slug: 'ai-services' },
		description: 'Chatbots, assistants and agents that answer, qualify and write for you.',
	},
	{
		title: 'SEO & Growth',
		href: '/services/$slug',
		params: { slug: 'seo-growth' },
		description:
			'Technical audits and content strategy that turn search traffic into customers.',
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
