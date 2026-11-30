import { IconChevronRight } from '@tabler/icons-react';
import { Link, useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuAction,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import {
	type DashboardNavGroup,
	type DashboardNavItem,
	getActiveDashboardSubItem,
	isDashboardPathActive,
} from './nav-data';
import { useCloseMobileSidebar } from './use-close-mobile-sidebar';

export function NavMain({ groups }: { groups: DashboardNavGroup[] }) {
	const pathname = useLocation({ select: (location) => location.pathname });

	return (
		<>
			{groups.map((group) => (
				<SidebarGroup key={group.label}>
					<SidebarGroupLabel>{group.label}</SidebarGroupLabel>
					<SidebarMenu>
						{group.items.map((item) => (
							<NavMainItem key={item.title} item={item} pathname={pathname} />
						))}
					</SidebarMenu>
				</SidebarGroup>
			))}
		</>
	);
}

function NavMainItem({
	item,
	pathname,
}: {
	item: DashboardNavItem;
	pathname: string;
}) {
	const activeSubItem = getActiveDashboardSubItem(item, pathname);
	const active =
		Boolean(activeSubItem) || isDashboardPathActive(pathname, item.to);
	const closeMobileSidebar = useCloseMobileSidebar();
	const [open, setOpen] = useState(active);
	const Icon = item.icon;
	const hasChildren = Boolean(item.items?.length);

	useEffect(() => {
		if (active) setOpen(true);
	}, [active]);

	return (
		<Collapsible
			open={open}
			onOpenChange={setOpen}
			render={<SidebarMenuItem />}
		>
			{hasChildren ? (
				<SidebarMenuButton
					tooltip={item.title}
					isActive={active && !activeSubItem}
					aria-expanded={open}
					onClick={() => setOpen((value) => !value)}
				>
					<Icon />
					<span>{item.title}</span>
				</SidebarMenuButton>
			) : (
				<SidebarMenuButton
					tooltip={item.title}
					isActive={active}
					render={<Link to={item.to} />}
					onClick={closeMobileSidebar}
				>
					<Icon />
					<span>{item.title}</span>
				</SidebarMenuButton>
			)}
			{item.items?.length ? (
				<>
					<CollapsibleTrigger
						render={<SidebarMenuAction className='aria-expanded:rotate-90' />}
					>
						<IconChevronRight />
						<span className='sr-only'>Toggle {item.title}</span>
					</CollapsibleTrigger>
					<CollapsibleContent>
						<SidebarMenuSub>
							{item.items.map((subItem) => (
								<SidebarMenuSubItem key={subItem.title}>
									<SidebarMenuSubButton
										isActive={activeSubItem?.to === subItem.to}
										render={<Link to={subItem.to} />}
										onClick={closeMobileSidebar}
									>
										<span>{subItem.title}</span>
									</SidebarMenuSubButton>
								</SidebarMenuSubItem>
							))}
						</SidebarMenuSub>
					</CollapsibleContent>
				</>
			) : null}
		</Collapsible>
	);
}
