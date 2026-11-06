import { IconLogout, IconSelector } from '@tabler/icons-react';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from '@/components/ui/sidebar';
import { SignOut } from './logout';

export type DashboardUser = {
	name: string;
	email: string;
	image?: string | null;
};

function getDisplayName(user: DashboardUser) {
	return user.name?.trim() || user.email;
}

function getInitials(user: DashboardUser) {
	const label = getDisplayName(user);
	const parts = label.split(/\s+/).filter(Boolean);

	if (parts.length > 1) {
		return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
	}

	return label.slice(0, 2).toUpperCase();
}

function UserAvatar({ user }: { user: DashboardUser }) {
	return (
		<Avatar>
			{user.image ? (
				<AvatarImage src={user.image} alt={getDisplayName(user)} />
			) : null}
			<AvatarFallback>{getInitials(user)}</AvatarFallback>
		</Avatar>
	);
}

export function NavUser({ user }: { user: DashboardUser }) {
	const { isMobile } = useSidebar();
	const [signOutOpen, setSignOutOpen] = useState(false);

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton size='lg' className='aria-expanded:bg-muted' />
						}
					>
						<UserAvatar user={user} />
						<div className='grid flex-1 text-left text-sm leading-tight'>
							<span className='truncate font-medium'>
								{getDisplayName(user)}
							</span>
							<span className='truncate text-xs'>{user.email}</span>
						</div>
						<IconSelector className='ml-auto size-4' />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className='min-w-56 rounded-lg'
						side={isMobile ? 'bottom' : 'right'}
						align='end'
						sideOffset={4}
					>
						<DropdownMenuGroup>
							<DropdownMenuLabel className='p-0 font-normal'>
								<div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
									<UserAvatar user={user} />
									<div className='grid flex-1 text-left text-sm leading-tight'>
										<span className='truncate font-medium'>
											{getDisplayName(user)}
										</span>
										<span className='truncate text-xs'>{user.email}</span>
									</div>
								</div>
							</DropdownMenuLabel>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuItem
							variant='destructive'
							onClick={() => setSignOutOpen(true)}
						>
							<IconLogout />
							Sign Out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
				{/* Kept outside the dropdown: the menu unmounts on item click, which
				    would otherwise take the alert dialog with it. */}
				<SignOut open={signOutOpen} onOpenChange={setSignOutOpen} />
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
