import { IconMenu2 } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '@/components/ui/sheet';
import { Logo } from '../logo';
import { mainNav } from '../nav';

const focusRing =
	'focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

export function MobileNav() {
	const [open, setOpen] = useState(false);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger
				render={
					<Button
						variant='ghost'
						size='icon'
						className='lg:hidden'
						aria-label='Open navigation menu'
					>
						<IconMenu2 className='size-5' />
					</Button>
				}
			/>
			{/* gap-0 removes the sheet's default gap so borders sit flush */}
			<SheetContent side='right' className='gap-0'>
				{/* h-16 matches the header; pr-14 keeps the logo clear of the close button */}
				<SheetHeader className='h-16 justify-center border-b px-6 py-0 pr-14'>
					<Logo />
					<SheetTitle className='sr-only'>ZenoxCore navigation</SheetTitle>
					<SheetDescription className='sr-only'>
						Browse ZenoxCore pages.
					</SheetDescription>
				</SheetHeader>

				{/* Scrolls on short screens while the CTA stays pinned below */}
				<nav
					className='flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4'
					aria-label='Mobile'
				>
					{mainNav.map((item) => {
						const isServiceSlug =
							item.href === '/services/$slug' &&
							'params' in item &&
							item.params !== undefined;
						return isServiceSlug ? (
							<Link
								key={item.href}
								to='/services/$slug'
								params={item.params as { slug: string }}
								preload='intent'
								activeProps={{ className: 'bg-muted/60 text-foreground' }}
								inactiveProps={{ className: 'text-muted-foreground' }}
								onClick={() => setOpen(false)}
								className={cn(
									'flex flex-col gap-0.5 rounded-md px-2 py-3 transition-colors hover:bg-muted hover:text-foreground',
									focusRing,
								)}
							>
								<span className='text-base font-medium'>{item.title}</span>
								<span className='text-sm leading-snug text-muted-foreground'>
									{item.description}
								</span>
							</Link>
						) : (
							<Link
								key={item.href}
								to={item.href}
								preload='intent'
								activeProps={{ className: 'bg-muted/60 text-foreground' }}
								inactiveProps={{ className: 'text-muted-foreground' }}
								onClick={() => setOpen(false)}
								className={cn(
									'flex flex-col gap-0.5 rounded-md px-2 py-3 transition-colors hover:bg-muted hover:text-foreground',
									focusRing,
								)}
							>
								<span className='text-base font-medium'>{item.title}</span>
								<span className='text-sm leading-snug text-muted-foreground'>
									{item.description}
								</span>
							</Link>
						);
					})}
				</nav>

				<SheetFooter className='border-t px-6 py-4'>
					<Link
						to='/contact'
						preload='intent'
						onClick={() => setOpen(false)}
						className={cn(buttonVariants(), 'w-full')}
					>
						Contact Us
					</Link>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}
