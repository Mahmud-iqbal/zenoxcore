import { Link } from '@tanstack/react-router';
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { DashboardNavLink } from './nav-data';

export function NavSecondary({
	items,
	...props
}: {
	items: DashboardNavLink[];
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
	return (
		<SidebarGroup {...props}>
			<SidebarGroupContent>
				<SidebarMenu>
					{items.map((item) => {
						const Icon = item.icon;

						return (
							<SidebarMenuItem key={item.title}>
								<SidebarMenuButton size='sm' render={<Link to={item.to} />}>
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
