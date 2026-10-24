import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { useState } from 'react';
import { CallToAction } from '@/components/pages/home/sections';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { brand } from '@/content/brand';
import { type Project, projects } from '@/data/work';

export const Route = createFileRoute('/work')({
	head: () => ({ meta: [{ title: 'Our work' }] }),
	component: Work,
});

const SECTION = 'container mx-auto px-4 py-20 lg:py-28';
const RATIO = {
	wide: 'aspect-[16/10]',
	tall: 'aspect-[4/5]',
	square: 'aspect-square',
};

/* -------- Thumbnail: real image if provided, else a generated mock-up -------- */

function Thumb({ p, className }: { p: Project; className?: string }) {
	if (p.image) {
		return (
			<img
				src={p.image}
				alt={`${p.title} screenshot`}
				className={cn('w-full rounded-xl object-cover', className)}
			/>
		);
	}
	return (
		<div
			aria-hidden
			className={cn('relative overflow-hidden rounded-xl p-5', className)}
			style={{
				background: `linear-gradient(150deg, oklch(0.4 0.16 ${p.hue}), oklch(0.19 0.05 ${p.hue}))`,
			}}
		>
			<div
				className='pointer-events-none absolute -top-10 -right-10 size-40 rounded-full blur-3xl'
				style={{ background: `oklch(0.7 0.15 ${p.hue} / 0.35)` }}
			/>
			{p.kind === 'site' && (
				<div className='relative space-y-3'>
					<div className='flex gap-1.5'>
						<span className='size-2 rounded-full bg-white/40' />
						<span className='size-2 rounded-full bg-white/25' />
						<span className='size-2 rounded-full bg-white/25' />
					</div>
					<div className='h-4 w-2/5 rounded-full bg-white/35' />
					<div className='h-2 w-3/5 rounded-full bg-white/15' />
					<div className='h-7 w-24 rounded-full bg-chart-1/70' />
					<div className='grid grid-cols-3 gap-2 pt-2'>
						<div className='h-16 rounded-lg bg-white/15' />
						<div className='h-16 rounded-lg bg-white/10' />
						<div className='h-16 rounded-lg bg-white/15' />
					</div>
				</div>
			)}
			{p.kind === 'dashboard' && (
				<div className='relative space-y-3'>
					<div className='grid grid-cols-3 gap-2'>
						<div className='h-10 rounded-lg bg-white/15' />
						<div className='h-10 rounded-lg bg-white/15' />
						<div className='h-10 rounded-lg bg-chart-1/50' />
					</div>
					<div className='flex h-24 items-end gap-2 rounded-lg bg-black/20 p-3'>
						{[35, 55, 40, 70, 50, 85, 65].map((h, i) => (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: this is fine
								key={i}
								className={cn(
									'flex-1 rounded-sm',
									i === 5 ? 'bg-chart-1/80' : 'bg-white/30',
								)}
								style={{ height: `${h}%` }}
							/>
						))}
					</div>
					<div className='h-2 w-1/2 rounded-full bg-white/20' />
				</div>
			)}
			{p.kind === 'chat' && (
				<div className='relative space-y-2.5'>
					<div className='h-8 w-3/5 rounded-2xl rounded-bl-sm bg-white/20' />
					<div className='ml-auto h-8 w-1/2 rounded-2xl rounded-br-sm bg-chart-1/60' />
					<div className='h-8 w-2/3 rounded-2xl rounded-bl-sm bg-white/20' />
					<div className='ml-auto h-8 w-2/5 rounded-2xl rounded-br-sm bg-chart-1/60' />
					<div className='mt-3 h-9 rounded-full bg-black/25' />
				</div>
			)}
		</div>
	);
}

/* ------------------------------ Page ------------------------------ */

function Work() {
	const [active, setActive] = useState<Project | null>(null);
	const [filter, setFilter] = useState('All');

	const [featured, ...rest] = projects;
	const categories = ['All', ...new Set(rest.map((p) => p.category))];
	const shown =
		filter === 'All' ? rest : rest.filter((p) => p.category === filter);

	return (
		<>
			<Hero />

			{/* Featured */}
			<section
				className='container mx-auto px-4 pt-20 lg:pt-28'
				aria-label='Featured project'
			>
				<button
					type='button'
					onClick={() => setActive(featured)}
					className='group block w-full text-left focus-visible:outline-none'
				>
					<Card className='overflow-hidden bg-linear-to-br from-primary/20 via-card to-card transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
						<CardContent className='grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12'>
							<Thumb
								p={featured}
								className='aspect-16/10 transition-transform duration-500 group-hover:scale-[1.02]'
							/>
							<div className='pb-2'>
								<Badge variant='secondary'>
									Featured · {featured.category}
								</Badge>
								<h2 className='mt-4 text-3xl font-semibold tracking-tight text-balance md:text-4xl'>
									{featured.title}
								</h2>
								<p className='mt-3 text-lg text-muted-foreground'>
									{featured.summary}
								</p>
								<div className='mt-5 flex flex-wrap gap-1.5'>
									{featured.tags.map((t) => (
										<Badge key={t} variant='outline'>
											{t}
										</Badge>
									))}
								</div>
								<span className='mt-8 inline-flex items-center gap-2 font-medium text-brand-accent'>
									View case study
									<IconArrowRight
										className='size-4 transition-transform group-hover:translate-x-1'
										aria-hidden
									/>
								</span>
							</div>
						</CardContent>
					</Card>
				</button>
			</section>

			{/* Filterable grid */}
			<section className={SECTION} aria-labelledby='work-all'>
				<div className='flex flex-wrap items-end justify-between gap-6'>
					<h2
						id='work-all'
						className='text-4xl font-semibold tracking-tight sm:text-5xl'
					>
						More projects
					</h2>
					<Tabs
						value={filter}
						onValueChange={(v) => setFilter(String(v))}
						className='max-w-full'
					>
						<TabsList className='h-auto flex-wrap justify-start gap-1 p-1'>
							{categories.map((c) => (
								<TabsTrigger key={c} value={c} className='px-4 py-2 text-sm'>
									{c}
								</TabsTrigger>
							))}
						</TabsList>
					</Tabs>
				</div>

				<ul className='mt-12 columns-1 gap-4 md:columns-2 lg:columns-3'>
					{shown.map((p) => (
						<li key={p.title} className='mb-4 break-inside-avoid'>
							<button
								type='button'
								onClick={() => setActive(p)}
								className='group relative block w-full text-left focus-visible:outline-none'
							>
								<Card className='transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
									<CardContent className='space-y-4'>
										<div className='relative overflow-hidden rounded-xl'>
											<Thumb
												p={p}
												className={cn(
													RATIO[p.ratio],
													'transition-transform duration-500 group-hover:scale-105',
												)}
											/>
											<span className='absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
												<IconArrowUpRight className='size-5' aria-hidden />
											</span>
										</div>
										<div>
											<Badge variant='secondary'>{p.category}</Badge>
											<h3 className='mt-3 text-xl font-semibold tracking-tight'>
												{p.title}
											</h3>
											<p className='mt-1.5 text-sm text-muted-foreground'>
												{p.summary}
											</p>
										</div>
									</CardContent>
								</Card>
							</button>
						</li>
					))}
				</ul>
			</section>

			<CallToAction />

			{/* Case study dialog */}
			<Dialog
				open={active !== null}
				onOpenChange={(o) => !o && setActive(null)}
			>
				<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-3xl'>
					{active && (
						<>
							<DialogHeader>
								<Badge variant='secondary' className='w-fit'>
									{active.category}
								</Badge>
								<DialogTitle className='text-2xl md:text-3xl'>
									{active.title}
								</DialogTitle>
								<DialogDescription className='text-base'>
									{active.summary}
								</DialogDescription>
							</DialogHeader>
							<Thumb p={active} className='aspect-16/8' />
							<div className='grid gap-6 md:grid-cols-3'>
								{[
									['Challenge', active.challenge],
									['Solution', active.solution],
									['Result', active.result],
								].map(([h, t]) => (
									<div key={h}>
										<h3 className='text-sm font-medium text-brand-accent'>
											{h}
										</h3>
										<p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
											{t}
										</p>
									</div>
								))}
							</div>
							<div className='flex flex-wrap gap-1.5'>
								{active.tags.map((t) => (
									<Badge key={t} variant='outline'>
										{t}
									</Badge>
								))}
							</div>
							<div className='flex flex-wrap gap-3 border-t border-border pt-5'>
								<Link
									to={brand.cta.href}
									preload='intent'
									className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
								>
									Start a similar project
								</Link>
								<Link
									to='/services/$slug'
									params={{ slug: active.serviceSlug }}
									preload='intent'
									className={cn(
										buttonVariants({ variant: 'outline', size: 'lg' }),
										'w-fit',
									)}
								>
									About {active.category}
								</Link>
							</div>
						</>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
}

/* ------------------------------ Hero ------------------------------ */

function Hero() {
	const stack = projects.slice(0, 3);
	const pos = [
		'left-0 top-0 -rotate-6',
		'right-2 top-16 rotate-3',
		'left-16 bottom-0 -rotate-1',
	];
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
			<div className='relative container mx-auto grid items-center gap-12 px-4 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28'>
				<div>
					<Badge
						variant='outline'
						className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						Our work
					</Badge>
					<h1 className='mt-6 bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent sm:text-6xl lg:text-7xl'>
						Projects that shipped and performed.
					</h1>
					<p className='mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						A selection of websites, software, automations and campaigns we have
						built with our clients. Open any project to see the challenge, the
						solution and the result.
					</p>
				</div>
				<div
					aria-hidden
					className='relative mx-auto hidden h-112 w-full max-w-md lg:block'
				>
					<div className='absolute inset-[20%] rounded-full bg-primary/50 blur-3xl' />
					{stack.map((p, i) => (
						<div
							key={p.title}
							className={cn(
								'absolute w-72 rounded-2xl border border-border bg-card/80 p-2 shadow-2xl shadow-primary/25 backdrop-blur transition-transform duration-500 hover:rotate-0',
								pos[i],
							)}
						>
							<Thumb p={p} className='aspect-16/10' />
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
