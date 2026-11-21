import {
	IconArrowRight,
	IconChartBar,
	IconRobot,
	IconSettingsAutomation,
	IconWorld,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@/components/ui/button';
import { heroServices } from '@/data/home';
import { heroStats } from '@/data/stats';
import { site } from '@/lib/site';

function MiniStat({ label, value }: { label: string; value: string }) {
	return (
		<div className='rounded-xl border border-border bg-card p-3'>
			<div className='text-[10px] uppercase tracking-wider text-muted-foreground'>
				{label}
			</div>
			<div className='mt-1 font-heading text-lg font-semibold text-foreground'>
				{value}
			</div>
			<div className='mt-1 text-[10px] text-chart-1'>↗ 12.4% this month</div>
		</div>
	);
}

function Dashboard() {
	return (
		<div className='relative mx-auto w-full max-w-lg'>
			{/* Floating signals */}
			<div
				aria-hidden
				className='float-soft absolute -top-6 -left-4 z-10 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground shadow-xl sm:-left-10'
			>
				<span className='size-2 rounded-full bg-chart-1' />
				+38% conversions
			</div>
			<div
				aria-hidden
				style={{ animationDelay: '-3.5s' }}
				className='float-soft absolute -right-2 -bottom-6 z-10 flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground shadow-xl sm:-right-8'
			>
				<IconRobot className='size-3.5 text-primary' stroke={1.75} />
				AI agent online
			</div>

			{/* Browser window */}
			<div className='relative rounded-2xl border border-border bg-card/90 p-2 shadow-2xl shadow-primary/10 backdrop-blur-xl'>
				<div className='rounded-xl border border-border bg-background/70 p-4'>
					<div className='flex items-center gap-2'>
						<span className='size-2 rounded-full bg-destructive/70' />
						<span className='size-2 rounded-full bg-chart-1/70' />
						<span className='size-2 rounded-full bg-primary/70' />
						<div className='ml-2 h-5 flex-1 rounded-md border border-border bg-muted/60' />
					</div>

					<div className='mt-4 grid grid-cols-2 gap-3'>
						<MiniStat label='Revenue' value='$48.2k' />
						<MiniStat label='Leads' value='1,284' />
					</div>

					<div className='mt-3 rounded-xl border border-border bg-card p-4'>
						<div className='flex items-center justify-between text-[10px] uppercase tracking-wider text-muted-foreground'>
							<span>Performance</span>
							<span>Last 30 days</span>
						</div>
						<svg
							viewBox='0 0 300 90'
							preserveAspectRatio='none'
							className='mt-3 h-24 w-full'
							aria-hidden='true'
						>
							<defs>
								<linearGradient id='hero-area' x1='0' y1='0' x2='0' y2='1'>
									<stop
										offset='0%'
										stopColor='var(--primary)'
										stopOpacity='0.35'
									/>
									<stop
										offset='100%'
										stopColor='var(--primary)'
										stopOpacity='0'
									/>
								</linearGradient>
							</defs>
							<path
								d='M0 78 C 30 72, 45 52, 75 58 S 120 30, 150 40 S 200 14, 230 26 S 275 8, 300 12 L300 90 L0 90 Z'
								fill='url(#hero-area)'
							/>
							<path
								d='M0 78 C 30 72, 45 52, 75 58 S 120 30, 150 40 S 200 14, 230 26 S 275 8, 300 12'
								fill='none'
								stroke='var(--primary)'
								strokeWidth='2.5'
								strokeLinecap='round'
							/>
						</svg>
						<div className='mt-2 flex justify-between text-[9px] text-muted-foreground'>
							<span>W1</span>
							<span>W2</span>
							<span>W3</span>
							<span>W4</span>
						</div>
					</div>

					<div className='mt-3 space-y-2'>
						{[
							{ icon: IconWorld, label: 'Website rebuild', value: '68%' },
							{
								icon: IconSettingsAutomation,
								label: 'Lead automation',
								value: '42%',
							},
							{ icon: IconChartBar, label: 'SEO growth', value: '31%' },
						].map(({ icon: Icon, label, value }) => (
							<div key={label} className='flex items-center gap-3'>
								<Icon
									className='size-3.5 shrink-0 text-muted-foreground'
									stroke={1.75}
								/>
								<span className='flex-1 text-[10px] text-muted-foreground'>
									{label}
								</span>
								<div className='h-1.5 w-16 overflow-hidden rounded-full bg-muted'>
									<div
										className='h-full rounded-full bg-primary'
										style={{ width: value }}
									/>
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}

export function Hero() {
	return (
		<section
			aria-labelledby='hero-heading'
			className='relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-background'
		>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-40 left-1/4 size-144 rounded-full bg-primary/25 blur-[150px]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute right-0 bottom-0 size-112 rounded-full bg-chart-1/10 blur-[130px]'
			/>

			<div className='container relative mx-auto grid items-center gap-16 px-4 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-16'>
				<div>
					<h1
						id='hero-heading'
						data-reveal
						className='mt-7 font-heading text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl'
					>
						We build websites that{' '}
						<span className='text-shimmer bg-linear-to-r from-brand-accent via-primary to-chart-1 bg-clip-text text-transparent'>
							actually sell.
						</span>
					</h1>

					<p
						data-reveal
						data-reveal-delay='90'
						className='mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground'
					>
						Strategy, design and engineering in one team. We launch sites that
						convert, then layer on analytics, AI and automation so they keep
						getting better.
					</p>

					<div
						data-reveal
						data-reveal-delay='160'
						className='mt-9 flex flex-wrap items-center gap-3'
					>
						<a
							href={`mailto:${site.email}`}
							className={buttonVariants({ size: 'lg' })}
						>
							Start a project <IconArrowRight className='size-4' />
						</a>
						<Link
							to='/services'
							className={buttonVariants({ variant: 'outline', size: 'lg' })}
						>
							Explore services
						</Link>
					</div>

					<ul
						aria-label='What we do'
						data-reveal
						data-reveal-delay='230'
						className='mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground'
					>
						{heroServices.map(({ label, icon: Icon }) => (
							<li key={label} className='flex items-center gap-2'>
								<Icon
									className='size-4 text-chart-1'
									stroke={1.75}
									aria-hidden
								/>
								{label}
							</li>
						))}
					</ul>

					<div
						data-reveal
						data-reveal-delay='300'
						className='mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-8'
					>
						{heroStats.map((stat) => (
							<div key={stat.label}>
								<div className='font-heading text-2xl font-semibold text-foreground'>
									{stat.value}
								</div>
								<div className='mt-1 text-xs text-muted-foreground'>
									{stat.label}
								</div>
							</div>
						))}
					</div>
				</div>

				<div data-reveal data-reveal-delay='180' className='relative'>
					<Dashboard />
				</div>
			</div>
		</section>
	);
}
