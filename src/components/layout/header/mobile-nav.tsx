import { IconMenu2 } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { useState } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '@/components/ui/sheet';
import { Logo } from '../logo';
import { mainNav } from '../nav';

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
			<SheetContent side='right'>
				<SheetHeader className='border-b px-6 py-4'>
					<Logo />
					<SheetTitle className='sr-only'>ZenoxCore navigation</SheetTitle>
					<SheetDescription className='sr-only'>
						Browse ZenoxCore pages.
					</SheetDescription>
				</SheetHeader>
				<nav className='flex flex-col gap-1 px-6 py-4' aria-label='Mobile'>
					{mainNav.map((item) => (
						<Link
							key={item.href}
							to={item.href}
							preload='intent'
							activeProps={{ className: 'bg-muted/60 text-foreground' }}
							inactiveProps={{ className: 'text-muted-foreground' }}
							onClick={() => setOpen(false)}
							className='flex flex-col rounded-md px-2 py-2.5 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
						>
							<span className='text-base font-medium'>{item.title}</span>
							<span className='text-sm text-muted-foreground'>
								{item.description}
							</span>
						</Link>
					))}
					<Link
						to='/contact'
						preload='intent'
						onClick={() => setOpen(false)}
						className={cn(buttonVariants(), 'mt-4 w-full')}
					>
						Contact Us
					</Link>
				</nav>
			</SheetContent>
		</Sheet>
	);
}
