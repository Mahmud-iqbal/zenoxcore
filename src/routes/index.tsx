import { IconArrowRight, IconCheck } from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { serviceNav } from '@/components/layout/nav';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/content/brand';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
	return (
		<>
			<Hero />
			<ValueProps />
			<Services />
			<CallToAction />
		</>
	);
}

function Hero() {
	return (
		<section className='container mx-auto px-4 py-20 lg:py-28'>
			<p className='text-sm font-medium tracking-widest text-brand-accent uppercase'>
				Digital agency
			</p>
			<h1 className='mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
				{brand.tagline}
			</h1>
			<p className='mt-6 max-w-2xl text-lg text-muted-foreground'>
				We are ZenoxCore. We design and build websites, apps and products for
				teams who need the work to ship, not just to look good in a portfolio.
			</p>
			<div className='mt-10 flex flex-wrap items-center gap-4'>
				<Link
					to={brand.cta.href}
					preload='intent'
					className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
				>
					{brand.cta.label}
				</Link>
				<Link
					to='/work'
					preload='intent'
					className={cn(
						buttonVariants({ variant: 'outline', size: 'lg' }),
						'w-fit',
					)}
				>
					See our work
				</Link>
			</div>
		</section>
	);
}

function ValueProps() {
	return (
		<section className='border-t' aria-labelledby='home-value-props'>
			<div className='container mx-auto px-4 py-16 lg:py-20'>
				<h2
					id='home-value-props'
					className='text-2xl font-semibold tracking-tight sm:text-3xl'
				>
					How we work
				</h2>
				<ul className='mt-8 grid gap-6 sm:grid-cols-3'>
					{brand.valueProps.map((prop) => (
						<li
							key={prop}
							className='flex items-start gap-3 text-muted-foreground'
						>
							<IconCheck
								className='mt-0.5 size-5 shrink-0 text-brand-accent'
								aria-hidden='true'
							/>
							<span>{prop}</span>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

function Services() {
	return (
		<section className='border-t' aria-labelledby='home-services'>
			<div className='container mx-auto px-4 py-16 lg:py-20'>
				<h2
					id='home-services'
					className='text-2xl font-semibold tracking-tight sm:text-3xl'
				>
					What we do
				</h2>
				<p className='mt-4 max-w-2xl text-lg text-muted-foreground'>
					Four things we do well, end to end.
				</p>
				<ul className='mt-8 grid gap-4 sm:grid-cols-2'>
					{serviceNav.map((service) => (
						<li key={service.href}>
							<Link
								to={service.href}
								preload='intent'
								className='group flex h-full flex-col rounded-lg border bg-card p-6 transition-colors hover:border-brand-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
							>
								<h3 className='text-lg font-semibold'>{service.title}</h3>
								<p className='mt-2 flex-1 text-muted-foreground'>
									{service.description}
								</p>
								<span className='mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent'>
									Learn more
									<IconArrowRight
										className='size-4 transition-transform group-hover:translate-x-0.5'
										aria-hidden='true'
									/>
								</span>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

function CallToAction() {
	return (
		<section className='border-t' aria-labelledby='home-cta'>
			<div className='container mx-auto px-4 py-16 lg:py-20'>
				<div className='rounded-lg border bg-card p-8 lg:p-12'>
					<h2
						id='home-cta'
						className='text-2xl font-semibold tracking-tight sm:text-3xl'
					>
						Tell us what you are working on
					</h2>
					<p className='mt-4 max-w-2xl text-lg text-muted-foreground'>
						We reply to every enquiry, usually within a working day. No
						automated sales sequence.
					</p>
					<Link
						to={brand.cta.href}
						preload='intent'
						className={cn(buttonVariants({ size: 'lg' }), 'mt-8 w-fit')}
					>
						{brand.cta.label}
					</Link>
				</div>
			</div>
		</section>
	);
}
