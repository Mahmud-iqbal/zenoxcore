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
			{/* Explicit width keeps the sheet inside small viewports. */}
			<SheetContent
				side='right'
				className='w-[min(22rem,92vw)] gap-0 overflow-x-hidden sm:max-w-sm'
			>
				{/* h-16 matches the header; pr-14 keeps the logo clear of the close button */}
				<SheetHeader className='h-16 shrink-0 justify-center border-b px-6 py-0 pr-14'>
					<Logo />
					<SheetTitle className='sr-only'>ZenoxCore navigation</SheetTitle>
					<SheetDescription className='sr-only'>
						Browse ZenoxCore pages.
					</SheetDescription>
				</SheetHeader>

				{/* min-h-0 lets the list scroll instead of pushing the footer out */}
				<nav
					className='flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 py-4'
					aria-label='Mobile'
				>
					{mainNav.map((item) => (
						<Link
							key={item.title}
							to={item.href}
							preload='intent'
							activeProps={{ className: 'bg-muted/60 text-foreground' }}
							inactiveProps={{ className: 'text-muted-foreground' }}
							onClick={() => setOpen(false)}
							className={cn(
								'flex items-center rounded-md px-3 py-3 text-base font-medium transition-colors hover:bg-muted hover:text-foreground',
								focusRing,
							)}
						>
							{item.title}
						</Link>
					))}
				</nav>

				<SheetFooter className='shrink-0 border-t px-6 py-4'>
					<Link
						to='/contact'
						preload='intent'
						onClick={() => setOpen(false)}
						className={cn(buttonVariants(), 'w-full')}
					>
						Start A Project
					</Link>
				</SheetFooter>
			</SheetContent>
		</Sheet>
	);
}
