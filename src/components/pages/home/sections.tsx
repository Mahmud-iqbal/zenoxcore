import { IconArrowRight, IconCheck } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import type { ReactNode } from 'react';
import MarqueeImport from 'react-fast-marquee';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { brand } from '@/data/brand';
import { engagement, faqs, featuredWork, process, tech } from '@/data/home';

// react-fast-marquee ships CommonJS; under Vite SSR the default import can arrive
// wrapped as { default: Component }. Unwrap it so it works on server and client.
//
const Marquee = ((
	MarqueeImport as unknown as { default?: typeof MarqueeImport }
).default ?? MarqueeImport) as typeof MarqueeImport;

const SECTION = 'container mx-auto px-4 py-20 lg:py-28';
const FADE =
	'[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]';

export function Head({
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

/* ------------------------------ Stats ------------------------------ */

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
