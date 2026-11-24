import {
	type Icon,
	IconArticle,
	IconBriefcase,
	IconInbox,
	IconLayoutDashboard,
	IconMail,
	IconMessages,
	IconRobot,
	IconSettings,
	IconTarget,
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
				title: 'Blog',
				to: '/dashboard/blog',
				icon: IconArticle,
				items: [
					{ title: 'All posts', to: '/dashboard/blog' },
					{ title: 'New post', to: '/dashboard/blog/new' },
					{ title: 'Categories', to: '/dashboard/blog/categories' },
				],
			},
			{
				title: 'Projects',
				to: '/dashboard/projects',
				icon: IconBriefcase,
				items: [
					{ title: 'All projects', to: '/dashboard/projects' },
					{ title: 'New project', to: '/dashboard/projects/new' },
				],
			},
		],
	},
	{
		label: 'Inbox',
		items: [
			{ title: 'Leads', to: '/dashboard/leads', icon: IconTarget },
			{ title: 'Comments', to: '/dashboard/comments', icon: IconMessages },
			{ title: 'Enquiries', to: '/dashboard/enquiries', icon: IconInbox },
			{ title: 'Subscribers', to: '/dashboard/subscribers', icon: IconMail },
			{
				title: 'Chat questions',
				to: '/dashboard/chat-questions',
				icon: IconRobot,
			},
			{
				title: 'Chat settings',
				to: '/dashboard/chat-settings',
				icon: IconSettings,
			},
		],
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
