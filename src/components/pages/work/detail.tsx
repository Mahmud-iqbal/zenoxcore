import {
	IconArrowLeft,
	IconArrowRight,
	IconArrowUpRight,
	IconBulb,
	IconTargetArrow,
	IconTrophy,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/data/brand';
import type { ServiceCategoryRecord } from '@/lib/services';
import type { WorkProject } from '@/lib/work';
import { Thumb } from './thumb';

const BEATS = [
	{
		key: 'challenge' as const,
		label: 'The challenge',
		kicker: 'Where it started',
		icon: IconTargetArrow,
	},
	{
		key: 'solution' as const,
		label: 'The solution',
		kicker: 'What we built',
		icon: IconBulb,
	},
	{
		key: 'result' as const,
		label: 'The result',
		kicker: 'What changed',
		icon: IconTrophy,
	},
];

export function WorkDetail({
	project,
	related,
	service,
}: {
	project: WorkProject;
	related: WorkProject[];
	service: Pick<ServiceCategoryRecord, 'slug' | 'name'> | null;
}) {
	return (
		<article>
			<Header project={project} />
			<Story project={project} />
			{related.length > 0 ? <Related projects={related} /> : null}
			<Close service={service} />
		</article>
	);
}

export function WorkNotFound() {
	return (
		<section className='container mx-auto px-4 py-24 lg:py-32'>
			<div className='mx-auto max-w-xl text-center'>
				<p className='text-sm font-medium tracking-[0.16em] text-brand-accent uppercase'>
					Case study
				</p>
				<h1 className='mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl'>
					That project is not here
				</h1>
				<p className='mt-4 text-balance text-muted-foreground'>
					It may have moved or never been published. Browse the rest of the work
					instead.
				</p>
				<Link to='/work' className={cn(buttonVariants({ size: 'lg' }), 'mt-8')}>
					See all work
				</Link>
			</div>
		</section>
	);
}

function Header({ project }: { project: WorkProject }) {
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
			<div className='relative container mx-auto grid items-center gap-12 px-4 py-12 lg:grid-cols-[1fr_0.95fr] lg:py-20'>
				<div>
					<Link
						to='/work'
						className='inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground'
					>
						<IconArrowLeft className='size-4' aria-hidden />
						All work
					</Link>
					<div className='mt-8 flex flex-wrap items-center gap-2'>
						<Badge variant='secondary'>{project.category}</Badge>
						{project.featured ? (
							<Badge variant='outline'>Featured</Badge>
						) : null}
					</div>
					<h1 className='mt-5 max-w-3xl bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-4xl font-semibold tracking-tight text-balance text-transparent sm:text-5xl lg:text-6xl'>
						{project.title}
					</h1>
					<p className='mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						{project.summary}
					</p>
					{project.tags.length > 0 ? (
						<ul className='mt-6 flex flex-wrap gap-1.5'>
							{project.tags.map((tag) => (
								<li key={tag}>
									<Badge variant='outline'>{tag}</Badge>
								</li>
							))}
						</ul>
					) : null}
				</div>
				<div className='relative'>
					<div
						aria-hidden
						className='absolute inset-[12%] rounded-full bg-primary/40 blur-3xl'
					/>
					<div className='relative rounded-2xl border border-border bg-card/80 p-2 shadow-2xl shadow-primary/20 backdrop-blur'>
						<Thumb p={project} className='aspect-16/10' />
					</div>
				</div>
			</div>
		</section>
	);
}

function Story({ project }: { project: WorkProject }) {
	return (
		<section
			className='container mx-auto px-4 py-16 lg:py-24'
			aria-labelledby='work-story'
		>
			<div className='mx-auto max-w-5xl'>
				<p className='text-sm font-medium tracking-[0.16em] text-brand-accent uppercase'>
					Case study
				</p>
				<h2
					id='work-story'
					className='mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl'
				>
					How it came together
				</h2>
				<ol className='mt-12 space-y-4'>
					{BEATS.map((beat, index) => {
						const Icon = beat.icon;
						const highlighted = beat.key === 'result';
						return (
							<li
								key={beat.key}
								className={cn(
									'grid gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10',
									highlighted && 'border-primary/35 bg-primary/5',
								)}
							>
								<div className='flex items-center gap-4 lg:flex-col lg:items-start'>
									<span
										className={cn(
											'flex size-12 shrink-0 items-center justify-center rounded-2xl text-primary-foreground shadow-lg',
											highlighted
												? 'bg-linear-to-br from-primary to-brand-accent shadow-primary/30'
												: 'bg-foreground text-background shadow-foreground/10',
										)}
									>
										<Icon className='size-6' aria-hidden />
									</span>
									<div>
										<p className='text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase'>
											{String(index + 1).padStart(2, '0')} · {beat.kicker}
										</p>
										<h3 className='mt-1 text-xl font-semibold tracking-tight'>
											{beat.label}
										</h3>
									</div>
								</div>
								<p className='text-base leading-relaxed whitespace-pre-wrap text-muted-foreground'>
									{project[beat.key]}
								</p>
							</li>
						);
					})}
				</ol>
			</div>
		</section>
	);
}

function Related({ projects }: { projects: WorkProject[] }) {
	return (
		<section className='border-t border-border' aria-labelledby='work-related'>
			<div className='container mx-auto px-4 py-16 lg:py-24'>
				<div className='flex flex-wrap items-end justify-between gap-4'>
					<h2
						id='work-related'
						className='text-3xl font-semibold tracking-tight sm:text-4xl'
					>
						More projects
					</h2>
					<Link
						to='/work'
						className='inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent'
					>
						See all work
						<IconArrowRight className='size-4' aria-hidden />
					</Link>
				</div>
				<ul className='mt-10 grid gap-4 md:grid-cols-3'>
					{projects.map((project) => (
						<li key={project.id}>
							<Link
								to='/work/$id'
								params={{ id: String(project.id) }}
								preload='intent'
								className='group block h-full focus-visible:outline-none'
							>
								<div className='flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
									<div className='relative p-2'>
										<Thumb
											p={project}
											className='aspect-16/10 transition-transform duration-500 group-hover:scale-[1.02]'
										/>
										<span className='absolute top-5 right-5 flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
											<IconArrowUpRight className='size-5' aria-hidden />
										</span>
									</div>
									<div className='flex flex-1 flex-col px-5 pt-2 pb-5'>
										<Badge variant='secondary' className='w-fit'>
											{project.category}
										</Badge>
										<h3 className='mt-3 text-lg font-semibold tracking-tight'>
											{project.title}
										</h3>
										<p className='mt-1.5 line-clamp-3 text-sm text-muted-foreground'>
											{project.summary}
										</p>
									</div>
								</div>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

function Close({
	service,
}: {
	service: Pick<ServiceCategoryRecord, 'slug' | 'name'> | null;
}) {
	return (
		<section className='border-t border-border'>
			<div className='container mx-auto flex flex-col items-start justify-between gap-8 px-4 py-16 lg:flex-row lg:items-center lg:py-20'>
				<div className='max-w-xl'>
					<p className='text-sm font-medium tracking-[0.16em] text-brand-accent uppercase'>
						Next project
					</p>
					<h2 className='mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl'>
						Want something in the same spirit?
					</h2>
					<p className='mt-3 text-muted-foreground'>
						Tell us what you are building. We will scope it, price it, and ship
						a working version you can react to.
					</p>
				</div>
				<div className='flex flex-wrap gap-3'>
					<Link
						to={brand.cta.href}
						preload='intent'
						className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}
					>
						Start a similar project
						<IconArrowRight className='size-4' aria-hidden />
					</Link>
					{service ? (
						<Link
							to='/services/$slug'
							params={{ slug: service.slug }}
							preload='intent'
							className={buttonVariants({ variant: 'outline', size: 'lg' })}
						>
							About {service.name}
						</Link>
					) : null}
				</div>
			</div>
		</section>
	);
}
