import { IconArrowUpRight, IconFlame } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import type { MouseEvent } from 'react';
import { flatItems, hasPopular, type ServiceCategory } from '@/data/services';

/* ---------------- Tile with cursor spotlight ---------------- */

const SPAN: Record<string, { cls: string; preview: number }> = {
	'web-development': { cls: 'lg:col-span-3', preview: 6 },
	'custom-software-saas': { cls: 'lg:col-span-3', preview: 6 },
	consulting: { cls: 'lg:col-span-3', preview: 6 },
	'research-services': { cls: 'lg:col-span-3', preview: 6 },
	'support-maintenance': { cls: 'md:col-span-2 lg:col-span-6', preview: 10 },
};
const DEFAULT_SPAN = { cls: 'lg:col-span-2', preview: 3 };

function Tile({ c }: { c: ServiceCategory }) {
	const span = SPAN[c.slug] ?? DEFAULT_SPAN;
	const items = flatItems(c);
	const shown = items.slice(0, span.preview);
	const rest = items.length - shown.length;

	const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
		const r = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
		e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
	};

	return (
		<li className={span.cls}>
			<Link
				to='/services/$slug'
				params={{ slug: c.slug }}
				onMouseMove={onMove}
				className='group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-linear-to-br from-card to-background p-6 transition-colors hover:border-primary/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:p-8'
			>
				<span
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(420px_circle_at_var(--x,50%)_var(--y,50%),color-mix(in_oklab,var(--primary)_28%,transparent),transparent_65%)]'
				/>
				<c.icon
					aria-hidden
					stroke={1.1}
					className='pointer-events-none absolute -right-8 -bottom-10 size-52 text-primary/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6'
				/>

				<div className='relative flex items-start justify-between gap-3'>
					<div className='flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-lg shadow-primary/30'>
						<c.icon className='size-7' aria-hidden />
					</div>
					<div className='flex items-center gap-2'>
						{hasPopular(c) && (
							<span className='inline-flex items-center gap-1 rounded-full border border-chart-1/40 bg-chart-1/10 px-2.5 py-1 text-xs text-chart-1'>
								<IconFlame className='size-3.5' aria-hidden />
								Most requested
							</span>
						)}
						<span className='flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'>
							<IconArrowUpRight className='size-5' aria-hidden />
						</span>
					</div>
				</div>

				<h2 className='relative mt-10 text-2xl font-semibold tracking-tight md:text-3xl'>
					{c.name}
				</h2>
				<p className='relative mt-2 max-w-md leading-relaxed text-muted-foreground'>
					{c.blurb}
				</p>

				<ul className='relative mt-6 flex flex-wrap gap-1.5'>
					{shown.map((i) => (
						<li
							key={i}
							className='rounded-full border border-border bg-background/50 px-2.5 py-1 text-xs text-muted-foreground'
						>
							{i}
						</li>
					))}
					{rest > 0 && (
						<li className='px-1.5 py-1 text-xs text-muted-foreground'>
							+{rest} more
						</li>
					)}
				</ul>
			</Link>
		</li>
	);
}

export function ServicesGrid({
	categories,
}: {
	categories: ServiceCategory[];
}) {
	return (
		<section
			id='all-services'
			className='container mx-auto scroll-mt-8 px-4 pb-24'
		>
			<ul className='grid gap-4 md:grid-cols-2 lg:grid-cols-6'>
				{categories.map((c) => (
					<Tile key={c.slug} c={c} />
				))}
			</ul>
		</section>
	);
}
