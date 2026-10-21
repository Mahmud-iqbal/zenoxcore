import type { FileRouteTypes } from '@/routeTree.gen';

export interface NavItem {
	title: string;
	/** Navigation target, passed straight to `<Link to>`. */
	href: FileRouteTypes['to'];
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
		href: '/services/web-development',
		description: 'Websites and web apps built to load fast, rank and convert.',
	},
	{
		title: 'UI/UX Design',
		href: '/services/ui-ux-design',
		description:
			'Research, wireframes and interfaces that make complex products obvious.',
	},
	{
		title: 'Mobile Apps',
		href: '/services/mobile-apps',
		description:
			'Native and cross-platform apps that feel at home on every device.',
	},
	{
		title: 'SEO',
		href: '/services/seo',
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
