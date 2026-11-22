import { IconArrowUpRight, IconFlame } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import { Badge } from '@/components/ui/badge';
import {
	flatItems,
	hasPopular,
	type ServiceCategory,
	serviceImage,
} from '@/data/services';

function ServiceTile({
	service,
	index,
}: {
	service: ServiceCategory;
	index: number;
}) {
	const items = flatItems(service);
	const shown = items.slice(0, 4);
	const rest = items.length - shown.length;

	return (
		<li data-reveal data-reveal-delay={index * 60}>
			<Link
				to='/services/$slug'
				params={{ slug: service.slug }}
				className='group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-linear-to-br from-card to-background transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
			>
				<div className='relative h-52 overflow-hidden sm:h-64'>
					<Image
						src={serviceImage(service.slug)}
						alt=''
						layout='fullWidth'
						className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
					/>
					{hasPopular(service) ? (
						<Badge
							variant='outline'
							className='absolute top-3 left-3 gap-1 border-chart-1/40 bg-background/85 text-chart-1 backdrop-blur'
						>
							<IconFlame className='size-3.5' aria-hidden />
							Most requested
						</Badge>
					) : null}
					<span
						aria-hidden
						className='absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border border-border bg-background/85 text-foreground backdrop-blur transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'
					>
						<IconArrowUpRight className='size-5' aria-hidden />
					</span>
				</div>

				<div className='flex flex-1 flex-col p-6 md:p-8'>
					<div>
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

					<ul className='mt-6 flex flex-wrap gap-1.5'>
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

					<div className='mt-auto flex items-center justify-between gap-2 border-t border-border pt-5'>
						<span className='text-sm font-medium text-foreground'>
							View service
						</span>
						<IconArrowUpRight
							className='size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
							aria-hidden
						/>
					</div>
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

				<ul className='mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
					{services.map((service, index) => (
						<ServiceTile key={service.slug} service={service} index={index} />
					))}
				</ul>
			</div>
		</section>
	);
}
