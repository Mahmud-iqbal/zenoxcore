import type { FileRouteTypes } from '@/routeTree.gen';

export interface NavItem {
	title: string;
	href: FileRouteTypes['fullPaths'];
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
	},
	{
		title: 'UI/UX Design',
		href: '/services/ui-ux-design',
	},
	{
		title: 'Mobile Apps',
		href: '/services/mobile-apps',
	},
	{
		title: 'SEO',
		href: '/services/seo',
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
