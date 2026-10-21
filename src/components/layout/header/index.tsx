import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { buttonVariants } from '@/components/ui/button';
import { Logo } from '../logo';
import { DesktopNav } from './desktop-nav';
import { MobileNav } from './mobile-nav';

export function Header() {
	return (
		<header className='sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/60'>
			<div className='container mx-auto flex h-16 items-center gap-4 px-4 lg:gap-8'>
				<div className='shrink-0'>
					<Logo />
				</div>
				<DesktopNav />
				<div className='ml-auto flex items-center gap-2'>
					<Link
						to='/contact'
						preload='intent'
						className={cn(buttonVariants(), 'hidden lg:inline-flex')}
					>
						Contact Us
					</Link>
					<MobileNav />
				</div>
			</div>
		</header>
	);
}
