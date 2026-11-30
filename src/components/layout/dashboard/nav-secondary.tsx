import { Link } from '@tanstack/react-router';
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { DashboardNavLink } from './nav-data';
import { useCloseMobileSidebar } from './use-close-mobile-sidebar';

export function NavSecondary({
	items,
	...props
}: {
	items: DashboardNavLink[];
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
	const closeMobileSidebar = useCloseMobileSidebar();

	return (
		<SidebarGroup {...props}>
			<SidebarGroupContent>
				<SidebarMenu>
					{items.map((item) => {
						const Icon = item.icon;

						return (
							<SidebarMenuItem key={item.title}>
								<SidebarMenuButton
									size='sm'
									render={<Link to={item.to} />}
									onClick={closeMobileSidebar}
								>
									<Icon />
									<span>{item.title}</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						);
					})}
				</SidebarMenu>
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
