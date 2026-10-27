import { Link } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/data/brand';
import { cn } from '@/lib/utils';

export default function Hero() {
	return (
		<section className='relative overflow-hidden border-b border-border'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-56 left-1/4 h-128 w-4xl rounded-full bg-primary/30 blur-[150px]'
			/>
			<div className='relative container mx-auto grid items-center gap-12 px-4 py-20 lg:grid-cols-[1.2fr_0.8fr] lg:py-28'>
				<div>
					<Badge
						variant='outline'
						className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						About us
					</Badge>
					<h1 className='mt-6 bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent sm:text-6xl lg:text-7xl'>
						The team behind the work.
					</h1>
					<p className='mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						We are ZenoxCore, a digital agency. We design, build and look after
						websites, software, AI and automation for teams who need the work to
						ship.
					</p>
					<div className='mt-10 flex flex-wrap gap-4'>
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
				</div>
				<div className='hidden lg:block'>
					<CoreVisual />
				</div>
			</div>
		</section>
	);
}

function CoreVisual() {
	return (
		<div aria-hidden className='relative mx-auto aspect-square w-full max-w-md'>
			<div className='absolute inset-[28%] rounded-full bg-primary/60 blur-3xl' />
			<div className='absolute inset-0 rounded-full border border-primary/25' />
			<div className='absolute inset-[13%] rounded-full border border-dashed border-primary/35' />
			<div className='absolute inset-[26%] rounded-full border border-primary/30' />

			<div className='absolute inset-0 animate-[spin_40s_linear_infinite] motion-reduce:animate-none'>
				<span className='absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-chart-1 shadow-[0_0_14px] shadow-chart-1' />
			</div>
			<div className='absolute inset-[13%] animate-[spin_28s_linear_infinite_reverse] motion-reduce:animate-none'>
				<span className='absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-brand-accent shadow-[0_0_12px] shadow-primary' />
			</div>
			<div className='absolute inset-[26%] animate-[spin_20s_linear_infinite] motion-reduce:animate-none'>
				<span className='absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-chart-1/80' />
			</div>

			<div className='absolute inset-[38%] flex items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-accent text-5xl font-semibold text-primary-foreground shadow-[0_0_60px] shadow-primary/70 ring-4 ring-chart-1/40'>
				Z
			</div>
		</div>
	);
}
