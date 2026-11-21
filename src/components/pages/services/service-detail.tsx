import {
	IconArrowLeft,
	IconArrowRight,
	IconArrowUpRight,
	IconCheck,
	IconFlame,
	IconSparkles,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { contactServiceForSlug } from '@/data/contact';
import {
	categories,
	hasPopular,
	MOST_REQUESTED,
	type ServiceCategory,
	type ServiceDetailContent,
	serviceImage,
} from '@/data/services';
import { CtaBand } from './cta-band';

type ServiceDetailProps = {
	service: ServiceCategory;
	detail: ServiceDetailContent;
	prev: ServiceCategory | null;
	next: ServiceCategory | null;
};

const STEPS = [
	{
		title: 'Discover',
		body: 'We learn your goals, your customers and what is in the way.',
	},
	{
		title: 'Plan',
		body: 'You get a clear scope, timeline and quote before we start.',
	},
	{
		title: 'Build',
		body: 'We deliver in stages you can review and give feedback on.',
	},
	{
		title: 'Launch & support',
		body: 'We go live, then stay on to maintain and improve it.',
	},
];

function ServiceVisual({ service }: { service: ServiceCategory }) {
	return (
		<div className='relative mx-auto w-full max-w-md'>
			<div
				aria-hidden
				className='absolute -inset-8 rounded-[3rem] bg-primary/25 blur-3xl'
			/>
			<div className='relative aspect-[4/5] overflow-hidden rounded-3xl border border-border shadow-2xl shadow-primary/20'>
				<Image
					src={serviceImage(service.slug)}
					alt={`${service.name} — how we work`}
					layout='fullWidth'
					className='h-full w-full object-cover'
				/>
				<div
					aria-hidden
					className='absolute inset-0 bg-linear-to-t from-background/90 via-background/10 to-transparent'
				/>
				<div className='absolute right-6 bottom-6 left-6'>
					<span className='flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg'>
						<service.icon className='size-6' aria-hidden />
					</span>
					<p className='mt-4 font-heading text-2xl font-semibold text-foreground'>
						{service.name}
					</p>
					<p className='mt-1 text-sm text-muted-foreground'>
						Built around your goals, delivered end to end.
					</p>
				</div>
			</div>
			<div
				aria-hidden
				className='absolute -top-4 -left-4 rounded-xl border border-border bg-card/90 px-3 py-2 text-xs font-medium text-foreground shadow-lg backdrop-blur'
			>
				Built around your goals
			</div>
			{hasPopular(service) ? (
				<div
					aria-hidden
					className='absolute top-[35%] -right-4 flex items-center gap-1.5 rounded-xl bg-chart-1 px-3 py-2 text-xs font-semibold text-black shadow-lg'
				>
					<IconFlame className='size-3.5' aria-hidden />
					Most requested
				</div>
			) : null}
			<div
				aria-hidden
				className='absolute -right-4 -bottom-4 rounded-xl border border-border bg-card/90 px-3 py-2 text-xs font-medium text-foreground shadow-lg backdrop-blur'
			>
				End to end delivery
			</div>
		</div>
	);
}

function DetailHero({ service }: { service: ServiceCategory }) {
	return (
		<section className='relative overflow-hidden border-b border-border'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-56 left-1/4 size-[30rem] rounded-full bg-primary/30 blur-[140px]'
			/>
			<div
				data-reveal
				className='container relative mx-auto grid items-center gap-12 px-4 pt-10 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24'
			>
				<div>
					<Link
						to='/services'
						className='inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground'
					>
						<IconArrowLeft className='size-4' aria-hidden />
						All services
					</Link>

					<div className='mt-10 flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-xl shadow-primary/40'>
						<service.icon className='size-7' aria-hidden />
					</div>
					<h1 className='mt-5 bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent md:text-6xl lg:text-7xl'>
						{service.name}
					</h1>
					<p className='mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						{service.blurb}
					</p>

					<ul className='mt-9 grid max-w-2xl gap-3 sm:grid-cols-3'>
						{service.outcomes.map((outcome) => (
							<li
								key={outcome}
								className='flex items-start gap-3 rounded-2xl border border-border bg-card/60 p-4 text-sm backdrop-blur'
							>
								<span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground'>
									<IconCheck className='size-3.5' stroke={2.5} aria-hidden />
								</span>
								{outcome}
							</li>
						))}
					</ul>

					<Link
						to='/contact'
						search={{ service: contactServiceForSlug(service.slug) }}
						className={`${buttonVariants({ size: 'lg' })} mt-9`}
					>
						Talk to us about {service.name}
					</Link>
				</div>
				<div className='hidden lg:block'>
					<ServiceVisual service={service} />
				</div>
			</div>
		</section>
	);
}

function Overview({ detail }: { detail: ServiceDetailContent }) {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto grid gap-12 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-start'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						Overview
					</p>
					<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						What this service really gives you.
					</h2>
					<p className='mt-5 leading-relaxed text-muted-foreground'>
						{detail.overview}
					</p>
				</div>
				<div className='grid gap-4 sm:grid-cols-2'>
					{detail.benefits.map((benefit) => (
						<Card key={benefit.title} className='border border-border'>
							<CardHeader>
								<span className='flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary'>
									<IconCheck className='size-4' stroke={2.5} aria-hidden />
								</span>
								<CardTitle className='mt-3 text-base'>
									{benefit.title}
								</CardTitle>
							</CardHeader>
							<CardContent>
								<p className='text-sm leading-relaxed text-muted-foreground'>
									{benefit.description}
								</p>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}

function Included({ service }: { service: ServiceCategory }) {
	const showLegend = service.groups.some((group) =>
		group.items.some((item) => MOST_REQUESTED.has(item)),
	);

	return (
		<section className='border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto px-4'>
				<div className='flex flex-wrap items-end justify-between gap-3'>
					<div>
						<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
							The details
						</p>
						<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
							What we can do
						</h2>
					</div>
					{showLegend ? (
						<p className='flex items-center gap-2 text-sm text-muted-foreground'>
							<span className='size-2 rounded-full bg-chart-1' aria-hidden />
							Most requested
						</p>
					) : null}
				</div>

				<div className='mt-10 grid gap-4 md:grid-cols-2'>
					{service.groups.map((group, i) => (
						<div
							key={group.title ?? i}
							className={`relative overflow-hidden rounded-3xl border border-border bg-linear-to-b from-card to-card/30 p-6 md:p-8 ${
								!group.title || service.groups.length === 1
									? 'md:col-span-2'
									: ''
							}`}
						>
							<span
								aria-hidden
								className='absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary to-transparent'
							/>
							<h3 className='flex items-center gap-3 font-heading text-lg font-semibold text-foreground'>
								<span className='flex size-7 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] text-primary'>
									{String(i + 1).padStart(2, '0')}
								</span>
								{group.title ?? 'Included services'}
								<Badge variant='secondary' className='font-normal'>
									{group.items.length}
								</Badge>
							</h3>
							<ul className='mt-5 flex flex-wrap gap-2'>
								{group.items.map((item) => {
									const hot = MOST_REQUESTED.has(item);
									return (
										<li key={item}>
											<Badge
												variant={hot ? 'outline' : 'secondary'}
												className={
													hot
														? 'gap-2 border-chart-1/40 bg-chart-1/10 text-chart-1'
														: ''
												}
											>
												{hot ? (
													<IconFlame className='size-3.5' aria-hidden />
												) : null}
												{item}
											</Badge>
										</li>
									);
								})}
							</ul>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Deliverables({ detail }: { detail: ServiceDetailContent }) {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto grid gap-10 px-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-start'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						What you get
					</p>
					<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						Tangible deliverables.
					</h2>
					<p className='mt-5 leading-relaxed text-muted-foreground'>
						No vague promises — here is what lands in your hands by the end.
					</p>
				</div>
				<ul className='grid gap-3 sm:grid-cols-2'>
					{detail.deliverables.map((item) => (
						<li
							key={item}
							className='flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground'
						>
							<span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
								<IconCheck className='size-3.5' stroke={2.5} aria-hidden />
							</span>
							{item}
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

function ProcessSteps() {
	return (
		<section className='border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					How we work
				</p>
				<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					A clear path from start to finish.
				</h2>
				<ol className='mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6'>
					{STEPS.map((step, i) => (
						<li key={step.title}>
							<div className='flex items-center gap-3'>
								<span className='flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-accent font-semibold text-primary-foreground shadow-lg shadow-primary/30'>
									{i + 1}
								</span>
								{i < STEPS.length - 1 ? (
									<span
										aria-hidden
										className='hidden h-px flex-1 bg-linear-to-r from-primary/60 to-transparent lg:block'
									/>
								) : null}
							</div>
							<h3 className='mt-5 font-heading text-lg font-semibold text-foreground'>
								{step.title}
							</h3>
							<p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
								{step.body}
							</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

function Faq({ detail }: { detail: ServiceDetailContent }) {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto max-w-4xl px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					Good questions
				</p>
				<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					Things people ask about this service.
				</h2>
				<Accordion className='mt-10 rounded-2xl border border-border bg-card px-6 shadow-sm sm:px-8'>
					{detail.faqs.map((faq) => (
						<AccordionItem key={faq.q} value={faq.q}>
							<AccordionTrigger className='text-left text-base font-medium text-foreground'>
								{faq.q}
							</AccordionTrigger>
							<AccordionContent className='leading-relaxed text-muted-foreground'>
								{faq.a}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}

function RelatedServices({
	current,
	prev,
	next,
}: {
	current: ServiceCategory;
	prev: ServiceCategory | null;
	next: ServiceCategory | null;
}) {
	const related = [prev, next]
		.filter((service): service is ServiceCategory => service !== null)
		.concat(
			categories.filter(
				(service) =>
					service.slug !== current.slug &&
					service.slug !== prev?.slug &&
					service.slug !== next?.slug,
			),
		)
		.slice(0, 3);

	return (
		<section className='border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto px-4'>
				<div className='flex flex-wrap items-end justify-between gap-4'>
					<div>
						<p className='flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
							<IconSparkles className='size-3.5' aria-hidden />
							Keep exploring
						</p>
						<h2 className='mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
							Other services you might need.
						</h2>
					</div>
					<Link
						to='/services'
						className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline'
					>
						Browse all services <IconArrowRight className='size-4' />
					</Link>
				</div>

				<div className='mt-10 grid gap-4 md:grid-cols-3'>
					{related.map((service) => (
						<Link
							key={service.slug}
							to='/services/$slug'
							params={{ slug: service.slug }}
							className='group flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg'
						>
							<div className='flex items-start justify-between'>
								<span className='flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary'>
									<service.icon className='size-5' aria-hidden />
								</span>
								<IconArrowUpRight
									className='size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary'
									aria-hidden
								/>
							</div>
							<h3 className='mt-6 font-heading text-lg font-semibold text-foreground'>
								{service.name}
							</h3>
							<p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
								{service.blurb}
							</p>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}

export function ServiceDetail({
	service,
	detail,
	prev,
	next,
}: ServiceDetailProps) {
	return (
		<>
			<DetailHero service={service} />
			<Overview detail={detail} />
			<Included service={service} />
			<Deliverables detail={detail} />
			<ProcessSteps />
			<Faq detail={detail} />
			<RelatedServices current={service} prev={prev} next={next} />
			<CtaBand />
		</>
	);
}
