import { IconArrowLeft, IconSearch } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@/components/ui/button';

export function NotFoundPage() {
	return (
		<main className='bg-background py-24 lg:py-32'>
			<div className='container mx-auto flex max-w-2xl flex-col items-center px-4 text-center'>
				<span className='flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
					<IconSearch className='size-6' stroke={1.75} aria-hidden />
				</span>
				<p className='mt-8 font-mono text-sm font-semibold tracking-[0.2em] text-primary'>
					404
				</p>
				<h1 className='mt-3 font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl'>
					We couldn't find that page.
				</h1>
				<p className='mt-5 text-base leading-relaxed text-muted-foreground'>
					The link might be out of date, or the page may have moved. Try the
					homepage or browse what we do — everything is still where you left it.
				</p>
				<div className='mt-9 flex flex-wrap justify-center gap-3'>
					<Link to='/' className={buttonVariants({ size: 'lg' })}>
						<IconArrowLeft className='size-4' />
						Back to home
					</Link>
					<Link
						to='/services'
						className={buttonVariants({ variant: 'outline', size: 'lg' })}
					>
						Browse services
					</Link>
				</div>
			</div>
		</main>
	);
}
