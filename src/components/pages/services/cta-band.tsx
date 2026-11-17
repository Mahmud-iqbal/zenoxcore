import { IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@/components/ui/button';

export function CtaBand() {
	return (
		<section className='bg-background px-4 py-14 lg:px-10'>
			<div className='container mx-auto'>
				<div className='flex flex-col gap-6 rounded-2xl border border-border bg-card px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-7'>
					<div>
						<h2 className='font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl'>
							Not sure where to start?
						</h2>
						<p className='mt-1.5 text-sm text-muted-foreground'>
							Tell us what you're building — we'll point you in the right
							direction.
						</p>
					</div>
					<Link
						to='/contact'
						className={buttonVariants({ size: 'lg', className: 'shrink-0' })}
					>
						Book a free consultation <IconArrowRight className='size-4' />
					</Link>
				</div>
			</div>
		</section>
	);
}
