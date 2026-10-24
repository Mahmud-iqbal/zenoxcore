import {
	IconArrowRight,
	IconArrowUpRight,
	IconCheck,
	IconMailCheck,
	IconQuote,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import MarqueeImport from 'react-fast-marquee';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { brand } from '@/content/brand';
import {
	engagement,
	faqs,
	featuredWork,
	process,
	stats,
	tech,
	testimonials,
} from '@/data/home';
import { categories, flatItems, MOST_REQUESTED } from '@/data/services';

// react-fast-marquee ships CommonJS; under Vite SSR the default import can arrive
// wrapped as { default: Component }. Unwrap it so it works on server and client.
const Marquee = ((
	MarqueeImport as unknown as { default?: typeof MarqueeImport }
).default ?? MarqueeImport) as typeof MarqueeImport;

const SECTION = 'container mx-auto px-4 py-20 lg:py-28';
const FADE =
	'[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]';
// Moves the shadcn carousel arrows up next to the section heading.
const PREV = '-top-16 right-14 left-auto translate-y-0';
const NEXT = '-top-16 right-0 translate-y-0';

function Head({
	id,
	title,
	text,
}: {
	id: string;
	title: ReactNode;
	text?: ReactNode;
}) {
	return (
		<div className='max-w-2xl'>
			<h2
				id={id}
				className='text-4xl font-semibold tracking-tight text-balance sm:text-5xl'
			>
				{title}
			</h2>
			{text && <p className='mt-4 text-lg text-muted-foreground'>{text}</p>}
		</div>
	);
}

/* ---------------------------- Marquee ---------------------------- */

export function ServiceMarquee() {
	const popular = [...MOST_REQUESTED];
	const more = categories
		.flatMap(flatItems)
		.filter((i) => !MOST_REQUESTED.has(i))
		.slice(0, 14);
	return (
		<section
			aria-label='Services we offer'
			className='space-y-3 border-y border-border bg-card/40 py-6'
		>
			<div className={FADE}>
				<Marquee autoFill pauseOnHover speed={40}>
					{categories.map((c) => (
						<Badge
							key={c.slug}
							variant='outline'
							className='mx-1.5 h-10 gap-2.5 bg-card px-5 text-sm font-medium'
						>
							<c.icon className='size-5 text-brand-accent' aria-hidden />
							{c.name}
						</Badge>
					))}
				</Marquee>
			</div>
			<div className={FADE}>
				<Marquee autoFill pauseOnHover direction='right' speed={30}>
					{[...popular, ...more].map((s) => (
						<Badge
							key={s}
							variant='outline'
							className='mx-1.5 h-9 gap-2 bg-background/50 px-4 text-sm text-muted-foreground'
						>
							{MOST_REQUESTED.has(s) && (
								<span
									className='size-1.5 rounded-full bg-chart-1'
									aria-hidden
								/>
							)}
							{s}
						</Badge>
					))}
				</Marquee>
			</div>
		</section>
	);
}

/* ---------------------------- Services ---------------------------- */

const HUES = [305, 285, 320, 295, 275, 330];

export function Services() {
	return (
		<section aria-labelledby='home-services' className={SECTION}>
			<Head
				id='home-services'
				title='Everything from first website to automated operations'
			/>
			<Carousel opts={{ align: 'start' }} className='mt-24'>
				<CarouselPrevious className={PREV} />
				<CarouselNext className={NEXT} />
				<CarouselContent className='-ml-4 py-2'>
					{categories.slice(0, 6).map((c, i) => (
						<CarouselItem key={c.slug} className='basis-74 pl-4 sm:basis-84'>
							<Link
								to='/services/$slug'
								params={{ slug: c.slug }}
								preload='intent'
								style={{
									background: `linear-gradient(165deg, oklch(0.34 0.14 ${HUES[i]}), oklch(0.18 0.045 ${HUES[i]}) 65%)`,
								}}
								className='group relative flex h-112 flex-col overflow-hidden rounded-3xl border border-white/10 p-7 transition-transform duration-300 hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
							>
								<c.icon
									aria-hidden
									stroke={1}
									className='pointer-events-none absolute -right-10 -bottom-12 size-72 text-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6'
								/>
								<div className='relative flex items-start justify-between'>
									<div className='flex size-14 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur'>
										<c.icon className='size-7' aria-hidden />
									</div>
									<span className='flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-chart-1 group-hover:text-background'>
										<IconArrowUpRight className='size-5' aria-hidden />
									</span>
								</div>
								<h3 className='relative mt-auto text-3xl leading-tight font-semibold tracking-tight'>
									{c.name}
								</h3>
								<p className='relative mt-3 text-sm leading-relaxed text-white/70'>
									{c.blurb}
								</p>
								<div className='relative mt-5 flex flex-wrap gap-1.5'>
									{flatItems(c)
										.slice(0, 3)
										.map((s) => (
											<Badge
												key={s}
												variant='secondary'
												className='bg-black/30 text-white/85'
											>
												{s}
											</Badge>
										))}
								</div>
							</Link>
						</CarouselItem>
					))}
					<CarouselItem className='basis-74 pl-4 sm:basis-84'>
						<Link
							to='/services'
							preload='intent'
							className='group flex h-112 flex-col items-start justify-end rounded-3xl border-2 border-dashed border-border p-7 transition-colors hover:border-primary hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
						>
							<span className='flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1'>
								<IconArrowRight className='size-7' aria-hidden />
							</span>
							<span className='mt-6 text-3xl font-semibold tracking-tight'>
								See all {categories.length} services
							</span>
							<span className='mt-2 text-muted-foreground'>
								Websites to AI agents to ongoing support.
							</span>
						</Link>
					</CarouselItem>
				</CarouselContent>
			</Carousel>
		</section>
	);
}

/* ------------------------------ Stats ------------------------------ */

export function Stats() {
	return (
		<section
			aria-label='ZenoxCore in numbers'
			className='container mx-auto px-4 pt-20 lg:pt-28'
		>
			<Card className='bg-linear-to-br from-primary/25 via-card to-card'>
				<CardContent className='grid grid-cols-2 gap-y-10 py-6 lg:grid-cols-4 lg:py-10'>
					{stats.map((s) => (
						<div
							key={s.label}
							className='px-4 text-center lg:border-l lg:border-border lg:first:border-0'
						>
							<p className='bg-linear-to-b from-foreground to-brand-accent bg-clip-text text-5xl font-semibold tracking-tight text-transparent lg:text-6xl'>
								{s.value}
							</p>
							<p className='mt-2 text-sm text-muted-foreground'>{s.label}</p>
						</div>
					))}
				</CardContent>
			</Card>
		</section>
	);
}

/* --------------------------- Featured work --------------------------- */

export function FeaturedWork() {
	return (
		<section aria-labelledby='home-work' className={SECTION}>
			<div className='flex flex-wrap items-end justify-between gap-6'>
				<Head
					id='home-work'
					title='Recent work'
					text='A few of the things we have shipped for teams like yours.'
				/>
				<Link
					to='/work'
					preload='intent'
					className={cn(
						buttonVariants({ variant: 'outline', size: 'lg' }),
						'w-fit',
					)}
				>
					See all work
					<IconArrowRight className='size-4' aria-hidden />
				</Link>
			</div>
			<ul className='mt-12 grid gap-4 md:grid-cols-3'>
				{featuredWork.map((w) => (
					<li key={w.title}>
						<Link
							to='/work'
							preload='intent'
							className='group block h-full focus-visible:outline-none'
						>
							<Card className='h-full transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
								<CardContent>
									{/* Screenshot placeholder: swap for a real image */}
									<div
										className='relative aspect-16/10 overflow-hidden rounded-xl p-4'
										style={{
											background: `linear-gradient(150deg, oklch(0.38 0.15 ${w.hue}), oklch(0.2 0.05 ${w.hue}))`,
										}}
									>
										<div className='h-3 w-1/3 rounded-full bg-white/30' />
										<div className='mt-3 h-2 w-1/2 rounded-full bg-white/15' />
										<div className='mt-6 grid grid-cols-3 gap-2'>
											<div className='h-14 rounded-lg bg-white/15' />
											<div className='h-14 rounded-lg bg-white/10' />
											<div className='h-14 rounded-lg bg-chart-1/40' />
										</div>
									</div>
								</CardContent>
								<CardHeader>
									<Badge variant='secondary' className='w-fit'>
										{w.category}
									</Badge>
									<CardTitle className='mt-2 text-xl'>{w.title}</CardTitle>
									<CardDescription>{w.summary}</CardDescription>
								</CardHeader>
								<CardFooter className='gap-1.5'>
									{w.tags.map((t) => (
										<Badge key={t} variant='outline'>
											{t}
										</Badge>
									))}
								</CardFooter>
							</Card>
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}

/* ------------------------------ Process ------------------------------ */

export function Process() {
	return (
		<section
			className='border-y border-border bg-card/40'
			aria-labelledby='home-process'
		>
			<div className={SECTION}>
				<Head
					id='home-process'
					title='From first call to live and supported'
					text='The same five steps on every project, so you always know what happens next.'
				/>
				<ol className='mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5'>
					{process.map((s, i) => (
						<li key={s.title} className='relative'>
							<Card className='h-full'>
								<CardHeader>
									<div className='flex items-center justify-between'>
										<span className='flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-lg shadow-primary/30'>
											<s.icon className='size-6' aria-hidden />
										</span>
										<Badge variant='outline'>Step {i + 1}</Badge>
									</div>
									<CardTitle className='mt-4 text-xl'>{s.title}</CardTitle>
									<CardDescription>{s.body}</CardDescription>
								</CardHeader>
							</Card>
							{i < process.length - 1 && (
								<span
									aria-hidden
									className='absolute top-10 left-full hidden h-px w-4 bg-linear-to-r from-primary to-transparent lg:block'
								/>
							)}
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

/* ------------------------------ Principles ------------------------------ */

export function Principles() {
	return (
		<section aria-labelledby='home-value-props' className={SECTION}>
			<h2
				id='home-value-props'
				className='text-xl font-medium text-muted-foreground'
			>
				How we work
			</h2>
			<ul className='mt-8 divide-y divide-border border-y border-border'>
				{brand.valueProps.map((prop) => (
					<li
						key={prop}
						className='group flex items-center gap-6 py-8 md:gap-10 md:py-12'
					>
						<span className='flex size-12 shrink-0 items-center justify-center rounded-full border border-border text-brand-accent transition-colors duration-300 group-hover:border-transparent group-hover:bg-linear-to-br group-hover:from-primary group-hover:to-brand-accent group-hover:text-primary-foreground md:size-16'>
							<IconCheck className='size-6 md:size-8' aria-hidden />
						</span>
						<p className='max-w-4xl text-2xl leading-tight font-semibold tracking-tight text-balance text-foreground/65 transition-colors duration-300 group-hover:text-foreground md:text-4xl lg:text-5xl'>
							{prop}
						</p>
					</li>
				))}
			</ul>
		</section>
	);
}

/* ------------------------------ Engagement ------------------------------ */

export function Engagement() {
	return (
		<section
			className='border-y border-border bg-card/40'
			aria-labelledby='home-engagement'
		>
			<div className={SECTION}>
				<Head
					id='home-engagement'
					title='Two ways to work with us'
					text='Start with a project, or keep a team on call. You can switch as your needs change.'
				/>
				<Tabs defaultValue='project' className='mt-10'>
					<TabsList className='h-11'>
						{engagement.map((e) => (
							<TabsTrigger
								key={e.value}
								value={e.value}
								className='px-6 text-base'
							>
								{e.label}
							</TabsTrigger>
						))}
					</TabsList>
					{engagement.map((e) => (
						<TabsContent key={e.value} value={e.value}>
							<Card className='mt-4 bg-linear-to-br from-primary/20 via-card to-card'>
								<CardHeader>
									<CardTitle className='max-w-2xl text-2xl text-balance md:text-3xl'>
										{e.title}
									</CardTitle>
									<CardDescription className='max-w-xl text-base'>
										{e.description}
									</CardDescription>
								</CardHeader>
								<CardContent className='grid gap-8 md:grid-cols-2'>
									<ul className='space-y-3'>
										{e.points.map((p) => (
											<li key={p} className='flex items-center gap-3'>
												<span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground'>
													<IconCheck className='size-3.5' aria-hidden />
												</span>
												{p}
											</li>
										))}
									</ul>
									<div>
										<p className='text-sm text-muted-foreground'>Best for</p>
										<p className='mt-1 text-lg'>{e.bestFor}</p>
									</div>
								</CardContent>
								<CardFooter>
									<Link
										to={brand.cta.href}
										preload='intent'
										className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
									>
										{brand.cta.label}
									</Link>
								</CardFooter>
							</Card>
						</TabsContent>
					))}
				</Tabs>
			</div>
		</section>
	);
}

/* ------------------------------ Tech stack ------------------------------ */

export function TechStack() {
	return (
		<section aria-label='Tools we build with' className='py-16 lg:py-20'>
			<p className='mb-8 text-center text-muted-foreground'>
				Built with tools your team already knows
			</p>
			<div className={FADE}>
				<Marquee autoFill pauseOnHover speed={35}>
					{tech.map((t) => (
						<div
							key={t.name}
							className='mx-6 flex items-center gap-2.5 text-muted-foreground transition-colors hover:text-foreground'
						>
							<t.icon className='size-8' aria-hidden />
							<span className='text-lg font-medium'>{t.name}</span>
						</div>
					))}
				</Marquee>
			</div>
		</section>
	);
}

/* ------------------------------ Testimonials ------------------------------ */

export function Testimonials() {
	return (
		<section className={SECTION} aria-labelledby='home-testimonials'>
			<Head id='home-testimonials' title='What clients say' />
			<Carousel opts={{ align: 'start', loop: true }} className='mt-24'>
				<CarouselPrevious className={PREV} />
				<CarouselNext className={NEXT} />
				<CarouselContent className='-ml-4'>
					{testimonials.map((t, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: this is fine
						<CarouselItem key={i} className='pl-4 md:basis-1/2 lg:basis-1/3'>
							<Card className='h-full'>
								<CardContent className='flex h-full flex-col'>
									<IconQuote className='size-9 text-chart-1' aria-hidden />
									<blockquote className='mt-4 flex-1 text-lg leading-relaxed'>
										{t.quote}
									</blockquote>
									<div className='mt-8 flex items-center gap-3'>
										<Avatar className='size-12'>
											<AvatarFallback>
												{t.name
													.split(' ')
													.map((n) => n[0])
													.join('')}
											</AvatarFallback>
										</Avatar>
										<div>
											<p className='font-medium'>{t.name}</p>
											<p className='text-sm text-muted-foreground'>{t.role}</p>
										</div>
									</div>
								</CardContent>
							</Card>
						</CarouselItem>
					))}
				</CarouselContent>
			</Carousel>
		</section>
	);
}

/* ------------------------------ FAQ ------------------------------ */

export function Faq() {
	return (
		<section
			className='border-y border-border bg-card/40'
			aria-labelledby='home-faq'
		>
			<div className={cn(SECTION, 'grid gap-12 lg:grid-cols-[0.8fr_1.2fr]')}>
				<div>
					<Head
						id='home-faq'
						title='Questions we hear a lot'
						text='Cannot find your answer? Ask us directly.'
					/>
					<Link
						to={brand.cta.href}
						preload='intent'
						className={cn(
							buttonVariants({ variant: 'outline', size: 'lg' }),
							'mt-8 w-fit',
						)}
					>
						Ask a question
					</Link>
				</div>
				<Accordion className='rounded-2xl border border-border bg-card px-6'>
					{faqs.map((f) => (
						<AccordionItem key={f.q} value={f.q}>
							<AccordionTrigger className='text-base md:text-lg'>
								{f.q}
							</AccordionTrigger>
							<AccordionContent className='text-base text-muted-foreground'>
								{f.a}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}

/* ------------------------------ CTA + newsletter ------------------------------ */

export function CallToAction() {
	return (
		<section aria-labelledby='home-cta' className={SECTION}>
			<div className='relative overflow-hidden rounded-[2rem] border border-primary/40 bg-linear-to-br from-primary/40 via-card to-card px-8 pt-12 pb-40 lg:px-16 lg:pt-16 lg:pb-64'>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-24 -right-16 size-96 rounded-full bg-chart-1/20 blur-3xl'
				/>
				<h2
					id='home-cta'
					className='relative max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl'
				>
					Tell us what you are working on
				</h2>
				<p className='relative mt-5 max-w-xl text-lg text-muted-foreground'>
					We reply to every enquiry, usually within a working day. No automated
					sales sequence.
				</p>
				<div className='relative mt-10 flex flex-wrap gap-4'>
					<Link
						to={brand.cta.href}
						preload='intent'
						className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
					>
						{brand.cta.label}
					</Link>
					<Link
						to='/services'
						preload='intent'
						className={cn(
							buttonVariants({ variant: 'outline', size: 'lg' }),
							'w-fit',
						)}
					>
						Browse services
					</Link>
				</div>
				<span
					aria-hidden
					className='pointer-events-none absolute bottom-[-0.2em] left-1/2 -translate-x-1/2 bg-linear-to-b from-primary/60 to-transparent bg-clip-text text-[22vw] leading-none font-semibold tracking-tighter whitespace-nowrap text-transparent select-none lg:text-[17rem]'
				>
					ZenoxCore
				</span>
			</div>
		</section>
	);
}

export function Newsletter() {
	const [done, setDone] = useState(false);

	const onSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		// TODO: send new FormData(e.currentTarget).get('email') to your newsletter provider.
		setDone(true);
	};

	return (
		<section
			aria-labelledby='home-newsletter'
			className='container mx-auto px-4 pb-20 lg:pb-28'
		>
			<Card>
				<CardContent className='grid items-center gap-6 py-4 md:grid-cols-2 lg:py-8'>
					<div>
						<h2
							id='home-newsletter'
							className='text-2xl font-semibold tracking-tight md:text-3xl'
						>
							Get practical ideas in your inbox
						</h2>
						<p className='mt-2 text-muted-foreground'>
							Short notes on building, automating and growing online. No spam,
							and you can unsubscribe any time.
						</p>
					</div>
					{done ? (
						<p className='flex items-center gap-3 text-lg'>
							<IconMailCheck className='size-7 text-chart-1' aria-hidden />
							Thanks. Check your inbox to confirm.
						</p>
					) : (
						<form
							onSubmit={onSubmit}
							className='flex flex-col gap-3 sm:flex-row'
						>
							<Input
								type='email'
								name='email'
								required
								autoComplete='email'
								placeholder='you@company.com'
								aria-label='Email address'
								className='h-11 flex-1'
							/>
							<Button type='submit' size='lg' className='h-11'>
								Subscribe
							</Button>
						</form>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
