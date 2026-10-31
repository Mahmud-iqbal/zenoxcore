import { buttonVariants } from '@/components/ui/button';

export function CtaBand() {
	return (
		<section className='container mx-auto px-4 pb-24'>
			<div className='relative overflow-hidden rounded-3xl border border-primary/40 bg-linear-to-br from-primary/35 via-card to-card p-8 md:p-14'>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-chart-1/20 blur-3xl'
				/>
				<h2 className='relative max-w-2xl text-3xl font-semibold tracking-tight text-balance md:text-5xl'>
					Not sure where to start? Tell us what you are building.
				</h2>
				<p className='relative mt-4 max-w-lg text-lg text-muted-foreground'>
					We will point you to the services that fit and what to do first.
				</p>
				<a
					href='/contact'
					className={`${buttonVariants({ size: 'lg' })} relative mt-8`}
				>
					Book a free consultation
				</a>
			</div>
		</section>
	);
}
