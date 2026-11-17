import type { FileRouteTypes } from '@/routeTree.gen';

export interface NavItem {
	title: string;
	href: FileRouteTypes['to'];
}

/** Primary navigation shown in the header. */
export const mainNav: NavItem[] = [
	{ title: 'Home', href: '/' },
	{ title: 'Services', href: '/services' },
	{ title: 'Work', href: '/work' },
	{ title: 'About', href: '/about' },
	{ title: 'Blog', href: '/blog' },
];
