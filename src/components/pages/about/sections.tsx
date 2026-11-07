import { IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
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
import { team, timeline, values } from '@/data/about';
import type { ServiceCategory } from '@/data/services';

const SECTION = 'container mx-auto px-4 py-20 lg:py-28';

/* ------------------------------ Statement ------------------------------ */

export function Statement() {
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

export function Values() {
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

export function Story() {
	if (timeline.length === 0) return null;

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

export function Team() {
	if (team.length === 0) return null;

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

export function Expertise({ categories }: { categories: ServiceCategory[] }) {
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
