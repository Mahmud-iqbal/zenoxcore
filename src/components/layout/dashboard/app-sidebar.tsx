import {
	IconArticle,
	IconBook,
	IconChartPie,
	IconFrame,
	IconLifebuoy,
	IconMap,
	IconRobot,
	IconSend,
	IconSettings,
	IconTerminal2,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from '@/components/ui/sidebar';
import { site } from '@/data/site';
import { NavMain } from './nav-main';
import { NavProjects } from './nav-projects';
import { NavSecondary } from './nav-secondary';
import { type DashboardUser, NavUser } from './nav-user';

const data = {
	navMain: [
		{
			title: 'Blog',
			url: '/dashboard/blog',
			icon: <IconArticle />,
			isActive: true,
			items: [
				{
					title: 'All posts',
					url: '/dashboard/blog',
				},
				{
					title: 'New post',
					url: '/dashboard/blog/new',
				},
				{
					title: 'Categories',
					url: '/dashboard/blog/categories',
				},
			],
		},
		{
			title: 'Playground',
			url: '#',
			icon: <IconTerminal2 />,
			isActive: true,
			items: [
				{
					title: 'History',
					url: '#',
				},
				{
					title: 'Starred',
					url: '#',
				},
				{
					title: 'Settings',
					url: '#',
				},
			],
		},
		{
			title: 'Models',
			url: '#',
			icon: <IconRobot />,
			items: [
				{
					title: 'Genesis',
					url: '#',
				},
				{
					title: 'Explorer',
					url: '#',
				},
				{
					title: 'Quantum',
					url: '#',
				},
			],
		},
		{
			title: 'Documentation',
			url: '#',
			icon: <IconBook />,
			items: [
				{
					title: 'Introduction',
					url: '#',
				},
				{
					title: 'Get Started',
					url: '#',
				},
				{
					title: 'Tutorials',
					url: '#',
				},
				{
					title: 'Changelog',
					url: '#',
				},
			],
		},
		{
			title: 'Settings',
			url: '#',
			icon: <IconSettings />,
			items: [
				{
					title: 'General',
					url: '#',
				},
				{
					title: 'Team',
					url: '#',
				},
				{
					title: 'Billing',
					url: '#',
				},
				{
					title: 'Limits',
					url: '#',
				},
			],
		},
	],
	navSecondary: [
		{
			title: 'Support',
			url: '#',
			icon: <IconLifebuoy />,
		},
		{
			title: 'Feedback',
			url: '#',
			icon: <IconSend />,
		},
	],
	projects: [
		{
			name: 'Design Engineering',
			url: '#',
			icon: <IconFrame />,
		},
		{
			name: 'Sales & Marketing',
			url: '#',
			icon: <IconChartPie />,
		},
		{
			name: 'Travel',
			url: '#',
			icon: <IconMap />,
		},
	],
};
export function AppSidebar({
	user,
	...props
}: React.ComponentProps<typeof Sidebar> & { user: DashboardUser }) {
	return (
		<Sidebar variant='inset' {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size='lg' render={<Link to='/dashboard' />}>
							<div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary font-heading text-sm font-semibold text-sidebar-primary-foreground'>
								{site.name.charAt(0)}
							</div>
							<div className='grid flex-1 text-left text-sm leading-tight'>
								<span className='truncate font-medium'>{site.name}</span>
								<span className='truncate text-xs'>Admin dashboard</span>
							</div>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={data.navMain} />
				<NavProjects projects={data.projects} />
				<NavSecondary items={data.navSecondary} className='mt-auto' />
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
}
