import {
	type Icon,
	IconArticle,
	IconBriefcase,
	IconFileText,
	IconInbox,
	IconLayoutDashboard,
	IconPhoto,
	IconSettings,
	IconSitemap,
	IconUserSearch,
	IconUsers,
	IconWorld,
} from '@tabler/icons-react';
import type { FileRouteTypes } from '@/routeTree.gen';

export type DashboardNavSubItem = {
	title: string;
	to: FileRouteTypes['to'];
};

export type DashboardNavItem = {
	title: string;
	to: FileRouteTypes['to'];
	icon: Icon;
	items?: DashboardNavSubItem[];
};

export type DashboardNavGroup = {
	label: string;
	items: DashboardNavItem[];
};

export type DashboardNavLink = {
	title: string;
	to: FileRouteTypes['to'];
	icon: Icon;
};

/** Sections shown in the dashboard sidebar, in display order. */
export const dashboardNav: DashboardNavGroup[] = [
	{
		label: 'Overview',
		items: [{ title: 'Overview', to: '/dashboard', icon: IconLayoutDashboard }],
	},
	{
		label: 'Content',
		items: [
			{
				title: 'Pages',
				to: '/dashboard/pages',
				icon: IconFileText,
				items: [
					{ title: 'Home', to: '/dashboard/pages/home' },
					{ title: 'About', to: '/dashboard/pages/about' },
					{ title: 'Contact', to: '/dashboard/pages/contact' },
					{ title: 'Terms', to: '/dashboard/pages/terms' },
					{ title: 'Privacy', to: '/dashboard/pages/privacy' },
				],
			},
			{
				title: 'Blog',
				to: '/dashboard/blog',
				icon: IconArticle,
				items: [
					{ title: 'All posts', to: '/dashboard/blog' },
					{ title: 'New post', to: '/dashboard/blog/new' },
					{ title: 'Categories', to: '/dashboard/blog/categories' },
				],
			},
			{ title: 'Work', to: '/dashboard/work', icon: IconBriefcase },
			{ title: 'Services', to: '/dashboard/services', icon: IconWorld },
			{ title: 'Media', to: '/dashboard/media', icon: IconPhoto },
		],
	},
	{
		label: 'Sales',
		items: [{ title: 'Leads', to: '/dashboard/leads', icon: IconUserSearch }],
	},
	{
		label: 'Inbox',
		items: [
			{ title: 'Enquiries', to: '/dashboard/enquiries', icon: IconInbox },
		],
	},
	{
		label: 'Site',
		items: [
			{ title: 'Navigation', to: '/dashboard/navigation', icon: IconSitemap },
			{ title: 'Settings', to: '/dashboard/settings', icon: IconSettings },
		],
	},
	{
		label: 'Admin',
		items: [{ title: 'Users', to: '/dashboard/users', icon: IconUsers }],
	},
];

/** Whether a dashboard path belongs to the given nav target. */
export function isDashboardPathActive(pathname: string, to: string): boolean {
	if (to === '/dashboard') {
		return pathname === '/dashboard' || pathname === '/dashboard/';
	}

	return pathname === to || pathname.startsWith(`${to}/`);
}

/** The most specific sub-item matching the current path, if any. */
export function getActiveDashboardSubItem(
	item: DashboardNavItem,
	pathname: string,
): DashboardNavSubItem | undefined {
	return item.items
		?.filter((subItem) => isDashboardPathActive(pathname, subItem.to))
		.sort((a, b) => b.to.length - a.to.length)[0];
}

/** Human-readable page title for the dashboard breadcrumb. */
export function getDashboardPageTitle(pathname: string): string {
	if (pathname === '/dashboard' || pathname === '/dashboard/') {
		return 'Overview';
	}

	let title = 'Overview';
	let matchedLength = -1;

	for (const group of dashboardNav) {
		for (const item of group.items) {
			if (!isDashboardPathActive(pathname, item.to)) continue;

			if (item.to.length >= matchedLength) {
				title = item.title;
				matchedLength = item.to.length;
			}

			for (const subItem of item.items ?? []) {
				if (!isDashboardPathActive(pathname, subItem.to)) continue;

				if (subItem.to.length >= matchedLength) {
					title = subItem.title;
					matchedLength = subItem.to.length;
				}
			}
		}
	}

	return title;
}
