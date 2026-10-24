import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { mainNav } from '../nav';

export function DesktopNav() {
	return (
		<NavigationMenu className='hidden lg:flex lg:flex-none' aria-label='Main'>
			<NavigationMenuList className='gap-1'>
				{mainNav.map((item) => (
					// Items must be <li> children of the list for valid markup
					<NavigationMenuItem key={item.href}>
						<NavigationMenuLink
							render={
								<Link
									to={item.href as any}
									{...((item as any).params ? { params: (item as any).params } : {})}
									preload='intent'
									activeProps={{ className: 'bg-muted/60 text-foreground' }}
									inactiveProps={{ className: 'text-muted-foreground' }}
								/>
							}
							className={cn(
								navigationMenuTriggerStyle(),
								'px-3 hover:text-foreground',
							)}
						>
							{item.title}
						</NavigationMenuLink>
					</NavigationMenuItem>
				))}
			</NavigationMenuList>
		</NavigationMenu>
	);
}
