import { IconArrowUpRight, IconFlame } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import type { MouseEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { flatItems, hasPopular, type ServiceCategory } from '@/data/services';

const SPANS: Record<string, { className: string; preview: number }> = {
	'web-development': { className: 'lg:col-span-3', preview: 6 },
	'custom-software-saas': { className: 'lg:col-span-3', preview: 6 },
	consulting: { className: 'lg:col-span-3', preview: 6 },
	'research-services': { className: 'lg:col-span-3', preview: 6 },
	'support-maintenance': {
		className: 'md:col-span-2 lg:col-span-6',
		preview: 10,
	},
};
const DEFAULT_SPAN = { className: 'lg:col-span-2', preview: 3 };

function ServiceTile({
	service,
	index,
}: {
	service: ServiceCategory;
	index: number;
}) {
	const span = SPANS[service.slug] ?? DEFAULT_SPAN;
	const items = flatItems(service);
	const shown = items.slice(0, span.preview);
	const rest = items.length - shown.length;

	const onMove = (event: MouseEvent<HTMLAnchorElement>) => {
		const rect = event.currentTarget.getBoundingClientRect();
		event.currentTarget.style.setProperty(
			'--x',
			`${event.clientX - rect.left}px`,
		);
		event.currentTarget.style.setProperty(
			'--y',
			`${event.clientY - rect.top}px`,
		);
	};

	return (
		<li data-reveal data-reveal-delay={index * 60} className={span.className}>
			<Link
				to='/services/$slug'
				params={{ slug: service.slug }}
				onMouseMove={onMove}
				className='group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-linear-to-br from-card to-background p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:p-8'
			>
				<span
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(420px_circle_at_var(--x,50%)_var(--y,50%),color-mix(in_oklab,var(--primary)_28%,transparent),transparent_65%)]'
				/>
				<service.icon
					aria-hidden
					stroke={1.1}
					className='pointer-events-none absolute -right-8 -bottom-10 size-52 text-primary/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6'
				/>

				<div className='relative flex items-start justify-between gap-3'>
					<div className='flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-lg shadow-primary/30'>
						<service.icon className='size-7' aria-hidden />
					</div>
					<div className='flex items-center gap-2'>
						{hasPopular(service) ? (
							<Badge
								variant='outline'
								className='gap-1 border-chart-1/40 bg-chart-1/10 text-chart-1'
							>
								<IconFlame className='size-3.5' aria-hidden />
								Most requested
							</Badge>
						) : null}
						<span className='flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'>
							<IconArrowUpRight className='size-5' aria-hidden />
						</span>
					</div>
				</div>

				<div className='relative mt-8'>
					<span className='font-mono text-[11px] tracking-[0.2em] text-muted-foreground/60'>
						{String(index + 1).padStart(2, '0')}
					</span>
					<h2 className='mt-2 font-heading text-2xl font-semibold tracking-tight md:text-3xl'>
						{service.name}
					</h2>
					<p className='mt-2 max-w-md leading-relaxed text-muted-foreground'>
						{service.blurb}
					</p>
				</div>

				<ul className='relative mt-6 flex flex-wrap gap-1.5'>
					{shown.map((item) => (
						<li
							key={item}
							className='rounded-full border border-border bg-background/50 px-2.5 py-1 text-xs text-muted-foreground'
						>
							{item}
						</li>
					))}
					{rest > 0 ? (
						<li className='px-1.5 py-1 text-xs text-muted-foreground'>
							+{rest} more
						</li>
					) : null}
				</ul>

				<div className='relative mt-auto flex items-center justify-between gap-2 border-t border-border pt-5'>
					<span className='text-sm font-medium text-foreground'>
						View service
					</span>
					<IconArrowUpRight
						className='size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
						aria-hidden
					/>
				</div>
			</Link>
		</li>
	);
}

export function ServiceGrid({ services }: { services: ServiceCategory[] }) {
	return (
		<section
			id='all-services'
			className='scroll-mt-24 bg-background py-20 lg:py-28'
		>
			<div className='container mx-auto px-4'>
				<div
					data-reveal
					className='flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'
				>
					<div>
						<Badge
							variant='outline'
							className='gap-2 bg-card/60 px-3 py-1 backdrop-blur'
						>
							<span className='size-2 rounded-full bg-chart-1' aria-hidden />
							Services
						</Badge>
						<h1 className='mt-5 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
							Everything you need,{' '}
							<span className='bg-linear-to-r from-brand-accent via-primary to-chart-1 bg-clip-text text-transparent'>
								in one place.
							</span>
						</h1>
						<p className='mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
							From the first idea to the work that keeps improving — pick a
							service to see exactly what we deliver.
						</p>
					</div>
					<Badge variant='outline' className='w-fit px-3 py-1'>
						{services.length} specialisms
					</Badge>
				</div>

				<ul className='mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6'>
					{services.map((service, index) => (
						<ServiceTile key={service.slug} service={service} index={index} />
					))}
				</ul>
			</div>
		</section>
	);
}
