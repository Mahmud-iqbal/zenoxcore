import { Image } from '@unpic/react';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { boundaries, industries, values, workSteps } from '@/data/about';
import { aboutFaqs } from '@/data/faq';
import { aboutStats } from '@/data/stats';

const TEAM_PHOTO =
	'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=80&fit=crop';

function Intro() {
	return (
		<section className='relative overflow-hidden border-b border-border bg-background'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-56 left-1/4 size-[34rem] rounded-full bg-primary/25 blur-[140px]'
			/>
			<div data-reveal className='container relative mx-auto py-20 lg:py-28'>
				<Badge
					variant='outline'
					className='gap-2 bg-card/60 px-3 py-1 backdrop-blur'
				>
					<span className='size-2 rounded-full bg-chart-1' aria-hidden />
					About ZenoxCore
				</Badge>
				<div className='mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'>
					<h1 className='max-w-4xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
						A small team with a serious commitment to{' '}
						<span className='bg-linear-to-r from-brand-accent via-primary to-chart-1 bg-clip-text text-transparent'>
							the work.
						</span>
					</h1>
					<Badge variant='outline' className='w-fit px-3 py-1'>
						Since 2019
					</Badge>
				</div>
				<p className='mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
					We're a focused digital studio building websites, software and systems
					for people who want the work to actually do something. No handoffs, no
					black boxes — just a team that stays with it.
				</p>
			</div>
		</section>
	);
}

function Story() {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto grid gap-14 px-4 lg:grid-cols-2 lg:items-center lg:gap-20'>
				<div data-reveal>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						Why we exist
					</p>
					<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						Good work should be built to last.
					</h2>
					<div className='mt-6 space-y-5 text-base leading-[1.8] text-foreground'>
						<p>
							ZenoxCore started with a frustration: too much digital work looked
							finished but didn't hold up in the real world. Slow sites,
							abandoned projects and agencies that disappeared after launch.
						</p>
						<p>
							So we built the studio we wanted to work with. One team from
							strategy to support, clear scopes, weekly demos, and code our
							clients actually own.
						</p>
						<p>
							We're deliberately small. It keeps us close to the work and close
							to the people we build it for.
						</p>
					</div>
				</div>
				<div
					data-reveal
					data-reveal-delay='100'
					className='relative aspect-[4/3] overflow-hidden rounded-3xl border border-border'
				>
					<Image
						src={TEAM_PHOTO}
						alt='The ZenoxCore team working together'
						layout='fullWidth'
						className='h-full w-full object-cover'
					/>
					<div className='absolute right-5 bottom-5 rounded-xl border border-border bg-background/90 px-4 py-3 shadow-lg backdrop-blur'>
						<p className='text-sm font-semibold text-foreground'>
							One team, start to finish
						</p>
						<p className='mt-0.5 text-xs text-muted-foreground'>
							Design · Build · Grow · Support
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}

function Values() {
	return (
		<section className='border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					What we believe
				</p>
				<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					The principles behind the work.
				</h2>
				<div className='mt-12 grid gap-5 sm:grid-cols-2'>
					{values.map((value, index) => (
						<Card
							key={value.title}
							data-reveal
							data-reveal-delay={index * 70}
							className='border border-border transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5'
						>
							<CardHeader>
								<span className='flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary'>
									<value.icon className='size-5' stroke={1.75} aria-hidden />
								</span>
								<CardTitle className='mt-4 text-lg'>{value.title}</CardTitle>
							</CardHeader>
							<CardContent>
								<p className='text-base leading-relaxed text-muted-foreground'>
									{value.body}
								</p>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}

function HowWeWork() {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<div
					data-reveal
					className='flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'
				>
					<div>
						<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
							How we work
						</p>
						<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
							A clear way of getting there.
						</h2>
						<p className='mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground'>
							No mystery, no surprises. You always know what we're doing, why,
							and what comes next.
						</p>
					</div>
					<Badge variant='outline' className='w-fit px-3 py-1'>
						{workSteps.length} stages
					</Badge>
				</div>
				<div className='mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
					{workSteps.map((step, i) => (
						<div
							key={step.title}
							data-reveal
							data-reveal-delay={i * 70}
							className='rounded-2xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-0.5'
						>
							<div className='flex items-center justify-between'>
								<span className='flex size-10 items-center justify-center rounded-full bg-primary font-mono text-xs text-primary-foreground'>
									{String(i + 1).padStart(2, '0')}
								</span>
								<span
									aria-hidden
									className='h-px w-10 bg-linear-to-r from-primary/50 to-transparent'
								/>
							</div>
							<h3 className='mt-6 font-heading text-lg font-semibold text-foreground'>
								{step.title}
							</h3>
							<p className='mt-2 text-sm leading-relaxed text-foreground'>
								{step.body}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Industries() {
	return (
		<section className='border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<div data-reveal>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						Where we fit
					</p>
					<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						The kinds of teams we help.
					</h2>
					<p className='mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground'>
						We work across a mix of industries — the common thread is a need for
						work that is clear, fast and built to last.
					</p>
				</div>
				<div className='mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{industries.map((industry, index) => (
						<div
							key={industry.title}
							data-reveal
							data-reveal-delay={index * 70}
							className='rounded-2xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-0.5'
						>
							<span className='flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary'>
								<industry.icon className='size-5' stroke={1.75} aria-hidden />
							</span>
							<h3 className='mt-5 font-heading text-lg font-semibold text-foreground'>
								{industry.title}
							</h3>
							<p className='mt-2 text-sm leading-relaxed text-foreground'>
								{industry.body}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Boundaries() {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-28'>
			<div className='container mx-auto grid gap-12 px-4 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20'>
				<div data-reveal>
					<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
						Our boundaries
					</p>
					<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
						What we won't do.
					</h2>
					<p className='mt-5 text-base leading-relaxed text-muted-foreground'>
						The promises below are easy to make and hard to keep. These are the
						ones we actually hold ourselves to.
					</p>
				</div>
				<div className='grid gap-4 sm:grid-cols-2'>
					{boundaries.map((boundary, index) => (
						<div
							key={boundary.title}
							data-reveal
							data-reveal-delay={index * 70}
							className='rounded-2xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-0.5'
						>
							<h3 className='font-heading text-base font-semibold text-foreground'>
								{boundary.title}
							</h3>
							<p className='mt-3 text-sm leading-relaxed text-foreground'>
								{boundary.body}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

function Faq() {
	return (
		<section className='border-b border-border bg-background py-20 lg:py-28'>
			<div data-reveal className='container mx-auto max-w-4xl px-4'>
				<p className='text-xs font-semibold uppercase tracking-[0.2em] text-primary'>
					Before we start
				</p>
				<h2 className='mt-4 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl'>
					Questions people ask us.
				</h2>
				<Accordion className='mt-10 rounded-2xl border border-border bg-card px-6 shadow-sm sm:px-8'>
					{aboutFaqs.map((faq) => (
						<AccordionItem key={faq.q} value={faq.q}>
							<AccordionTrigger className='text-left text-base font-medium text-foreground'>
								{faq.q}
							</AccordionTrigger>
							<AccordionContent className='leading-relaxed text-foreground'>
								{faq.a}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}

function Stats() {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto px-4'>
				<div className='grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border/60 lg:grid-cols-4'>
					{aboutStats.map((stat, index) => (
						<div
							key={stat.label}
							data-reveal
							data-reveal-delay={index * 70}
							className='bg-background px-6 py-10 text-center sm:py-12'
						>
							<div className='font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl'>
								{stat.value}
							</div>
							<div className='mt-3 text-sm text-muted-foreground'>
								{stat.label}
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export function AboutPage() {
	return (
		<>
			<Intro />
			<Story />
			<Values />
			<HowWeWork />
			<Industries />
			<Boundaries />
			<Faq />
			<Stats />
		</>
	);
}
