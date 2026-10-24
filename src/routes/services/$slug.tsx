import { IconArrowLeft, IconArrowRight, IconCheck } from '@tabler/icons-react';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-brand';
import { buttonVariants } from '@/components/ui/button';
import { categories, getCategory, MOST_REQUESTED } from '@/data/services';

export const Route = createFileRoute('/services/$slug')({
	loader: ({ params }) => {
		if (!getCategory(params.slug)) throw notFound();
		return { slug: params.slug };
	},
	head: ({ params }) => ({
		meta: [
			{ title: `${getCategory(params.slug)?.name ?? 'Service'} | Services` },
		],
	}),
	notFoundComponent: () => (
		<div className='container mx-auto px-4 py-24'>
			<h1 className='text-4xl font-semibold tracking-tight'>
				Service not found
			</h1>
			<p className='mt-3 text-muted-foreground'>
				That service does not exist or has moved.
			</p>
			<Link to='/services' className={`${buttonVariants()} mt-8`}>
				See all services
			</Link>
		</div>
	),
	component: RouteComponent,
});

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
		title: 'Launch and support',
		body: 'We go live, then stay on to maintain and improve it.',
	},
];

function RouteComponent() {
	const { slug } = Route.useParams();
	const index = categories.findIndex((c) => c.slug === slug);
	const c = categories[index];
	const prev = categories[(index - 1 + categories.length) % categories.length];
	const next = categories[(index + 1) % categories.length];
	const contactHref = `/contact?service=${encodeURIComponent(c.name)}`;
	const showLegend = c.groups.some((g) =>
		g.items.some((i) => MOST_REQUESTED.has(i)),
	);

	return (
		<div>
			{/* Header */}
			<section className='relative overflow-hidden border-b border-border'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-56 left-1/4 h-120 w-208 rounded-full bg-primary/30 blur-[140px]'
				/>
				<c.icon
					aria-hidden
					stroke={0.8}
					className='pointer-events-none absolute -top-8 -right-20 size-136 text-primary/15'
				/>

				<div className='relative container mx-auto px-4 pt-10 pb-16 md:pb-24'>
					<Link
						to='/services'
						className='inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground backdrop-blur transition-colors hover:text-foreground'
					>
						<IconArrowLeft className='size-4' aria-hidden />
						All services
					</Link>

					<div className='mt-12 flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-xl shadow-primary/40'>
						<c.icon className='size-9' aria-hidden />
					</div>
					<h1 className='mt-6 max-w-3xl bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent md:text-7xl'>
						{c.name}
					</h1>
					<p className='mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						{c.blurb}
					</p>

					<ul className='mt-10 grid max-w-4xl gap-3 sm:grid-cols-3'>
						{c.outcomes.map((o) => (
							<li
								key={o}
								className='flex items-start gap-3 rounded-2xl border border-border bg-card/60 p-4 text-sm backdrop-blur'
							>
								<span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground'>
									<IconCheck className='size-3.5' aria-hidden />
								</span>
								{o}
							</li>
						))}
					</ul>

					<a
						href={contactHref}
						className={`${buttonVariants({ size: 'lg' })} mt-10`}
					>
						Talk to us about {c.name}
					</a>
				</div>
			</section>

			{/* What we can do */}
			<section className='container mx-auto px-4 py-16 md:py-24'>
				<div className='flex flex-wrap items-end justify-between gap-3'>
					<h2 className='text-3xl font-semibold tracking-tight md:text-4xl'>
						What we can do
					</h2>
					{showLegend && (
						<p className='flex items-center gap-2 text-sm text-muted-foreground'>
							<span className='size-2 rounded-full bg-chart-1' aria-hidden />
							Most requested
						</p>
					)}
				</div>

				<div className='mt-8 grid gap-4 md:grid-cols-2'>
					{c.groups.map((g, i) => (
						<div
							key={g.title ?? i}
							className={`relative overflow-hidden rounded-3xl border border-border bg-linear-to-b from-card to-card/30 p-6 md:p-8 ${
								!g.title || c.groups.length === 1 ? 'md:col-span-2' : ''
							}`}
						>
							<span
								aria-hidden
								className='absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary to-transparent'
							/>
							<h3 className='flex items-center gap-3 text-lg font-semibold'>
								{g.title ?? 'Included services'}
								<span className='rounded-full bg-secondary px-2 py-0.5 text-xs font-normal text-muted-foreground'>
									{g.items.length}
								</span>
							</h3>
							<ul className='mt-5 flex flex-wrap gap-2'>
								{g.items.map((item) => {
									const hot = MOST_REQUESTED.has(item);
									return (
										<li
											key={item}
											className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
												hot
													? 'border-chart-1/40 bg-chart-1/10'
													: 'border-border bg-secondary/50'
											}`}
										>
											{hot && (
												<span className='size-2 rounded-full bg-chart-1' />
											)}
											{item}
										</li>
									);
								})}
							</ul>
						</div>
					))}
				</div>
			</section>

			{/* How it works */}
			<section className='border-y border-border bg-card/60'>
				<div className='container mx-auto px-4 py-16 md:py-24'>
					<h2 className='text-3xl font-semibold tracking-tight md:text-4xl'>
						How it works
					</h2>
					<ol className='mt-12 grid gap-10 md:grid-cols-4 md:gap-6'>
						{STEPS.map((s, i) => (
							<li key={s.title}>
								<div className='flex items-center gap-3'>
									<span className='flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-brand-accent font-semibold text-primary-foreground shadow-lg shadow-primary/40'>
										{i + 1}
									</span>
									{i < STEPS.length - 1 && (
										<span
											aria-hidden
											className='hidden h-px flex-1 bg-linear-to-r from-primary/60 to-transparent md:block'
										/>
									)}
								</div>
								<h3 className='mt-5 text-lg font-semibold'>{s.title}</h3>
								<p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
									{s.body}
								</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			{/* Prev / next */}
			<section className='container mx-auto grid gap-4 px-4 py-16 sm:grid-cols-2'>
				{[
					{ t: prev, label: 'Previous', Arrow: IconArrowLeft, end: false },
					{ t: next, label: 'Next', Arrow: IconArrowRight, end: true },
				].map(({ t, label, Arrow, end }) => (
					<Link
						key={label}
						to='/services/$slug'
						params={{ slug: t.slug }}
						className={`group flex items-center justify-between gap-4 rounded-3xl border border-border bg-card p-6 transition-colors hover:border-primary/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
							end ? 'flex-row-reverse text-right' : ''
						}`}
					>
						<span className='flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'>
							<Arrow className='size-5' aria-hidden />
						</span>
						<div>
							<p className='text-sm text-muted-foreground'>{label}</p>
							<p className='mt-1 text-lg font-semibold'>{t.name}</p>
						</div>
					</Link>
				))}
			</section>

			<CtaBand />
		</div>
	);
}
