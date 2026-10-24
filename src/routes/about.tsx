import { IconArrowRight } from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { CallToAction } from '@/components/pages/home/sections';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { brand } from '@/content/brand';
import { team, timeline, values } from '@/data/about';
import { categories } from '@/data/services';

export const Route = createFileRoute('/about')({
	head: () => ({ meta: [{ title: 'About us' }] }),
	component: About,
});

const SECTION = 'container mx-auto px-4 py-20 lg:py-28';

function About() {
	return (
		<>
			<Hero />
			<Statement />
			<Values />
			<Story />
			<Team />
			<Expertise />
			<CallToAction />
		</>
	);
}

/* ------------------------------ Hero ------------------------------ */

// Concentric "core" with slowly orbiting gold dots.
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

function Hero() {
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

/* ------------------------------ Statement ------------------------------ */

function Statement() {
	return (
		<section className={SECTION} aria-label='What we believe'>
			<p className='max-w-5xl text-3xl leading-tight font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl'>
				Good digital work is shipped, measured and looked after.{' '}
				<span className='text-muted-foreground'>
					Not handed over and forgotten.
				</span>
			</p>
		</section>
	);
}

/* ------------------------------ Values ------------------------------ */

function Values() {
	return (
		<section
			className='border-y border-border bg-card/40'
			aria-labelledby='about-values'
		>
			<div className={SECTION}>
				<h2
					id='about-values'
					className='max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl'
				>
					How we think about the work
				</h2>
				<ul className='mt-12 grid gap-4 md:grid-cols-2'>
					{values.map((v) => (
						<li key={v.title}>
							<Card className='relative h-full overflow-hidden bg-linear-to-br from-card to-background'>
								<v.icon
									aria-hidden
									stroke={1}
									className='pointer-events-none absolute -right-8 -bottom-10 size-52 text-primary/10'
								/>
								<CardHeader className='relative'>
									<span className='flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-lg shadow-primary/30'>
										<v.icon className='size-7' aria-hidden />
									</span>
									<CardTitle className='mt-6 text-2xl'>{v.title}</CardTitle>
									<CardDescription className='max-w-md text-base leading-relaxed'>
										{v.body}
									</CardDescription>
								</CardHeader>
							</Card>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

/* ------------------------------ Story ------------------------------ */

function Story() {
	return (
		<section className={SECTION} aria-labelledby='about-story'>
			<div className='grid gap-12 lg:grid-cols-[0.8fr_1.2fr]'>
				<div>
					<h2
						id='about-story'
						className='text-4xl font-semibold tracking-tight text-balance sm:text-5xl'
					>
						Our story
					</h2>
					<p className='mt-4 max-w-sm text-lg text-muted-foreground'>
						How ZenoxCore got to where it is today.
					</p>
				</div>
				<ol className='relative space-y-6 border-l border-border pl-8'>
					{timeline.map((t) => (
						<li key={t.title} className='relative'>
							<span
								aria-hidden
								className='absolute top-6 left-[-2.4rem] size-3 rounded-full bg-chart-1 shadow-[0_0_14px] shadow-chart-1 ring-4 ring-background'
							/>
							<Card>
								<CardHeader>
									<Badge variant='outline' className='w-fit'>
										{t.year}
									</Badge>
									<CardTitle className='mt-2 text-xl'>{t.title}</CardTitle>
									<CardDescription className='text-base'>
										{t.body}
									</CardDescription>
								</CardHeader>
							</Card>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

/* ------------------------------ Team ------------------------------ */

function Team() {
	return (
		<section
			className='border-y border-border bg-card/40'
			aria-labelledby='about-team'
		>
			<div className={SECTION}>
				<h2
					id='about-team'
					className='max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl'
				>
					The people you will work with
				</h2>
				<ul className='mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
					{team.map((m, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: this is fine
						<li key={i}>
							<Card className='h-full items-center text-center'>
								<CardContent className='flex flex-col items-center gap-4 pt-4'>
									<Avatar className='size-24 ring-4 ring-primary/30'>
										<AvatarFallback className='bg-linear-to-br from-primary to-brand-accent text-2xl font-semibold text-primary-foreground'>
											{m.name
												.split(' ')
												.map((n) => n[0])
												.join('')}
										</AvatarFallback>
									</Avatar>
									<div>
										<p className='text-lg font-semibold'>{m.name}</p>
										<p className='text-sm text-brand-accent'>{m.role}</p>
										<p className='mt-3 text-sm text-muted-foreground'>
											{m.bio}
										</p>
									</div>
								</CardContent>
							</Card>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

/* ------------------------------ Expertise ------------------------------ */

function Expertise() {
	return (
		<section className={SECTION} aria-labelledby='about-expertise'>
			<div className='flex flex-wrap items-end justify-between gap-6'>
				<div className='max-w-2xl'>
					<h2
						id='about-expertise'
						className='text-4xl font-semibold tracking-tight text-balance sm:text-5xl'
					>
						What we do
					</h2>
					<p className='mt-4 text-lg text-muted-foreground'>
						Pick a service to see what is included.
					</p>
				</div>
				<Link
					to='/services'
					preload='intent'
					className={cn(
						buttonVariants({ variant: 'outline', size: 'lg' }),
						'w-fit',
					)}
				>
					All services
					<IconArrowRight className='size-4' aria-hidden />
				</Link>
			</div>
			<ul className='mt-10 flex flex-wrap gap-3'>
				{categories.map((c) => (
					<li key={c.slug}>
						<Link
							to='/services/$slug'
							params={{ slug: c.slug }}
							preload='intent'
							className='group inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-5 py-3 text-base font-medium transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
						>
							<c.icon
								className='size-5 text-brand-accent transition-colors group-hover:text-primary-foreground'
								aria-hidden
							/>
							{c.name}
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
