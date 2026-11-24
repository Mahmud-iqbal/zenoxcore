import {
	IconArrowLeft,
	IconArrowRight,
	IconArrowUpRight,
	IconCheck,
	IconQuote,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import { CtaBand } from '@/components/pages/services/cta-band';
import type { Project, ProjectExtra } from '@/components/pages/work/types';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

function Cover({ project }: { project: Project }) {
	return (
		<section className='relative overflow-hidden border-b border-border bg-background'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-40 -right-24 size-[28rem] rounded-full bg-primary/20 blur-[130px]'
			/>
			<div
				data-reveal
				className='container relative mx-auto grid gap-10 px-4 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-20'
			>
				<div>
					<Link
						to='/work'
						className='inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground'
					>
						<IconArrowLeft className='size-4' aria-hidden />
						All work
					</Link>
					<div className='mt-8 flex flex-wrap items-center gap-2'>
						<Badge variant='secondary'>{project.category}</Badge>
						<Badge
							variant='outline'
							className='border-chart-1/40 bg-chart-1/10 text-chart-1'
						>
							{project.result}
						</Badge>
					</div>
					<h1 className='mt-5 max-w-2xl font-heading text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl'>
						{project.title}
					</h1>
					<p className='mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg'>
						{project.summary}
					</p>
					<div className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-3'>
						{project.metrics?.length ? (
							<a
								href='#results'
								className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline'
							>
								See the results <IconArrowRight className='size-4' />
							</a>
						) : null}
						{project.liveUrl ? (
							<a
								href={project.liveUrl}
								target='_blank'
								rel='noreferrer'
								className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline'
							>
								Visit live site <IconArrowUpRight className='size-4' />
							</a>
						) : null}
					</div>
				</div>
				<div className='relative aspect-[4/3] overflow-hidden rounded-2xl border border-border'>
					<Image
						src={project.image}
						alt={`${project.client} project`}
						layout='fullWidth'
						loading='eager'
						fetchPriority='high'
						className='h-full w-full object-cover'
					/>
				</div>
			</div>
		</section>
	);
}

function Meta({ project }: { project: Project }) {
	return (
		<section className='border-b border-border bg-background'>
			<div
				data-reveal
				className='container mx-auto grid gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:py-12'
			>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground'>
						Client
					</p>
					<p className='mt-2 text-base font-medium text-foreground'>
						{project.client}
					</p>
				</div>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground'>
						Category
					</p>
					<p className='mt-2 text-base font-medium text-foreground'>
						{project.category}
					</p>
				</div>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground'>
						Year
					</p>
					<p className='mt-2 text-base font-medium text-foreground'>
						{project.year}
					</p>
				</div>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground'>
						Services
					</p>
					<div className='mt-3 flex flex-wrap gap-1.5'>
						{project.services.map((service) => (
							<Badge key={service} variant='secondary' className='text-[11px]'>
								{service}
							</Badge>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}

function Story({ project }: { project: Project }) {
	const blocks = [
		{ label: 'The challenge', body: project.challenge },
		{ label: 'Our approach', body: project.approach },
		{ label: 'The outcome', body: project.outcome },
	];

	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto grid gap-14 px-4 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						The story
					</p>
					<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						What we set out to change.
					</h2>
					<p className='mt-5 text-base leading-relaxed text-muted-foreground'>
						Every project starts with a real problem. Here is how we understood
						it and what we did about it.
					</p>
				</div>
				<div className='space-y-12'>
					{blocks.map((block, i) => (
						<div key={block.label} className='flex gap-6'>
							<span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs text-primary'>
								{String(i + 1).padStart(2, '0')}
							</span>
							<div>
								<h3 className='font-heading text-xl font-semibold text-foreground'>
									{block.label}
								</h3>
								<p className='mt-3 text-base leading-[1.8] text-foreground'>
									{block.body}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Deliverables({ extra }: { extra: ProjectExtra }) {
	return (
		<section className='border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto grid gap-12 px-4 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						The scope
					</p>
					<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						What we actually delivered.
					</h2>
					<p className='mt-5 text-base leading-relaxed text-muted-foreground'>
						A clear, tangible list of what landed at the end of the project.
					</p>
				</div>
				<ul className='grid gap-3 sm:grid-cols-2'>
					{extra.deliverables.map((item) => (
						<li
							key={item}
							className='flex items-start gap-3 rounded-xl border border-border bg-card px-5 py-4 text-sm leading-relaxed text-foreground'
						>
							<span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
								<IconCheck className='size-3' stroke={2.5} aria-hidden />
							</span>
							{item}
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

function Gallery({
	project,
	extra,
}: {
	project: Project;
	extra: ProjectExtra;
}) {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					A closer look
				</p>
				<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					Inside the work.
				</h2>
				<div className='mt-10 grid gap-5 sm:grid-cols-2'>
					{[project.image, ...extra.gallery].slice(0, 4).map((src, i) => (
						<div
							key={src}
							className='relative aspect-[4/3] overflow-hidden rounded-2xl border border-border'
						>
							<Image
								src={src}
								alt={`${project.client} project image ${i + 1}`}
								layout='fullWidth'
								loading='lazy'
								className='h-full w-full object-cover'
							/>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Results({ project }: { project: Project }) {
	if (!project.metrics?.length) return null;

	return (
		<section
			id='results'
			className='scroll-mt-24 border-b border-border bg-background py-20 lg:py-28'
		>
			<div className='container mx-auto px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					The results
				</p>
				<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					What changed after launch.
				</h2>
				<div className='mt-10 grid gap-5 sm:grid-cols-3'>
					{project.metrics.map((metric) => (
						<div
							key={metric.label}
							className='rounded-2xl border border-border bg-card p-8'
						>
							<div className='font-heading text-4xl font-semibold text-brand-accent sm:text-5xl'>
								{metric.value}
							</div>
							<div className='mt-3 flex items-center gap-2 text-sm text-muted-foreground'>
								<IconCheck
									className='size-4 text-primary'
									stroke={2.5}
									aria-hidden
								/>
								{metric.label}
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Timeline({ extra }: { extra: ProjectExtra }) {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					How it unfolded
				</p>
				<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					From kickoff to launch.
				</h2>
				<ol className='mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4'>
					{extra.timeline.map((step, i) => (
						<li key={step.phase} className='relative'>
							<div className='flex items-center gap-3'>
								<span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-accent text-sm font-semibold text-primary-foreground'>
									{i + 1}
								</span>
								<span className='text-xs text-muted-foreground'>
									{step.duration}
								</span>
							</div>
							<h3 className='mt-5 font-heading text-lg font-semibold text-foreground'>
								{step.phase}
							</h3>
							<p className='mt-2 text-sm leading-relaxed text-foreground'>
								{step.detail}
							</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

function BuiltWith({ extra }: { extra: ProjectExtra }) {
	return (
		<section className='border-b border-border bg-background py-12 lg:py-16'>
			<div className='container mx-auto flex flex-col gap-5 px-4 sm:flex-row sm:items-center sm:justify-between'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground'>
						Built with
					</p>
					<p className='mt-2 text-base font-medium text-foreground'>
						The tools behind this project
					</p>
				</div>
				<div className='flex flex-wrap gap-2'>
					{extra.technologies.map((tech) => (
						<Badge key={tech} variant='outline' className='px-3 py-1 text-xs'>
							{tech}
						</Badge>
					))}
				</div>
			</div>
		</section>
	);
}

function Testimonial({ project }: { project: Project }) {
	if (!project.testimonial) return null;

	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto max-w-4xl px-4 text-center'>
				<IconQuote
					className='mx-auto size-9 text-primary/40'
					stroke={1.5}
					aria-hidden
				/>
				<blockquote className='mt-7 font-heading text-2xl leading-relaxed font-medium text-balance text-foreground sm:text-3xl'>
					“{project.testimonial.quote}”
				</blockquote>
				<p className='mt-8 text-sm font-semibold text-foreground'>
					{project.testimonial.name}
				</p>
				<p className='mt-1 text-xs text-muted-foreground'>
					{project.testimonial.role}
				</p>
			</div>
		</section>
	);
}

function NextProject({ next }: { next: Project | null }) {
	if (!next) return null;

	return (
		<section className='bg-background py-16 lg:py-20'>
			<div className='container mx-auto px-4'>
				<Link
					to='/work/$slug'
					params={{ slug: next.slug }}
					className='group flex flex-col gap-6 rounded-3xl border border-border bg-card p-5 transition-colors hover:border-primary/50 sm:flex-row sm:items-center sm:p-6'
				>
					<div className='relative h-44 w-full overflow-hidden rounded-2xl sm:h-32 sm:w-56'>
						<Image
							src={next.image}
							alt={`${next.client} project`}
							layout='fullWidth'
							className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
						/>
					</div>
					<div className='flex-1'>
						<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
							Next project
						</p>
						<h3 className='mt-2 font-heading text-xl font-semibold text-foreground sm:text-2xl'>
							{next.title}
						</h3>
						<p className='mt-1 text-sm text-muted-foreground'>{next.client}</p>
					</div>
					<span
						className={buttonVariants({
							variant: 'outline',
							size: 'lg',
						})}
					>
						View case study <IconArrowRight className='size-4' />
					</span>
				</Link>
			</div>
		</section>
	);
}

export function WorkDetail({
	project,
	extra,
	next,
}: {
	project: Project;
	extra: ProjectExtra;
	next: Project | null;
}) {
	return (
		<>
			<Cover project={project} />
			<Meta project={project} />
			<Story project={project} />
			<Deliverables extra={extra} />
			<Gallery project={project} extra={extra} />
			<Results project={project} />
			<Timeline extra={extra} />
			<BuiltWith extra={extra} />
			<Testimonial project={project} />
			<NextProject next={next} />
			<CtaBand />
		</>
	);
}
