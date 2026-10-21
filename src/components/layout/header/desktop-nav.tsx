import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import {
	NavigationMenu,
	NavigationMenuLink,
	NavigationMenuList,
	navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { mainNav } from '../nav';

export function DesktopNav() {
	return (
		<NavigationMenu className='hidden lg:flex lg:flex-none' aria-label='Main'>
			<NavigationMenuList>
				{mainNav.map((item) => (
					<NavigationMenuLink
						key={item.href}
						render={
							<Link
								to={item.href}
								preload='intent'
								activeProps={{ className: 'bg-muted/50 text-foreground' }}
								inactiveProps={{ className: 'text-muted-foreground' }}
							/>
						}
						className={cn(
							navigationMenuTriggerStyle(),
							'hover:text-foreground',
						)}
					>
						{item.title}
					</NavigationMenuLink>
				))}
			</NavigationMenuList>
		</NavigationMenu>
	);
}
