import { IconWorld } from '@tabler/icons-react';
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
import { site } from '@/lib/site';
import { type DashboardNavLink, dashboardNav } from './nav-data';
import { NavMain } from './nav-main';
import { NavSecondary } from './nav-secondary';
import { type DashboardUser, NavUser } from './nav-user';
import { useCloseMobileSidebar } from './use-close-mobile-sidebar';

const secondaryNav: DashboardNavLink[] = [
	{ title: 'View website', to: '/', icon: IconWorld },
];

export function AppSidebar({
	user,
	...props
}: React.ComponentProps<typeof Sidebar> & { user: DashboardUser }) {
	const closeMobileSidebar = useCloseMobileSidebar();

	return (
		<Sidebar variant='inset' {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							size='lg'
							render={<Link to='/dashboard' />}
							onClick={closeMobileSidebar}
						>
							<img
								src='/logo.png'
								alt=''
								width={32}
								height={32}
								className='size-8 shrink-0'
							/>
							<div className='grid flex-1 text-left text-sm leading-tight'>
								<span className='truncate font-medium'>{site.name}</span>
								<span className='truncate text-xs'>Admin dashboard</span>
							</div>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain groups={dashboardNav} />
				<NavSecondary items={secondaryNav} className='mt-auto' />
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
}
