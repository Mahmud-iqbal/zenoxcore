import { buttonVariants } from '@/components/ui/button';
import type { ServiceCategory } from '@/data/services';

/* ---------------- Orbit hero visual ---------------- */

// Full class strings so Tailwind detects them. Counter-spin keeps icons upright.
const OUTER = 'animate-[spin_70s_linear_infinite] motion-reduce:animate-none';
const OUTER_COUNTER =
	'animate-[spin_70s_linear_infinite_reverse] motion-reduce:animate-none';
const INNER =
	'animate-[spin_50s_linear_infinite_reverse] motion-reduce:animate-none';
const INNER_COUNTER =
	'animate-[spin_50s_linear_infinite] motion-reduce:animate-none';

function Ring({
	inset,
	items,
	ring,
	counter,
}: {
	inset: string;
	items: ServiceCategory[];
	ring: string;
	counter: string;
}) {
	return (
		<div
			className={`absolute rounded-full border border-dashed border-primary/40 ${inset} ${ring}`}
		>
			{items.map((c, i) => {
				const angle = (360 / items.length) * i;
				return (
					<div
						key={c.slug}
						className='absolute inset-0'
						style={{ transform: `rotate(${angle}deg)` }}
					>
						<div className='absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2'>
							<div className={counter}>
								<div
									style={{ transform: `rotate(${-angle}deg)` }}
									className='flex size-12 items-center justify-center rounded-full border border-border bg-card/80 text-brand-accent shadow-lg shadow-primary/30 backdrop-blur md:size-14'
								>
									<c.icon className='size-6' aria-hidden />
								</div>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
}

function Orbit({ categories }: { categories: ServiceCategory[] }) {
	return (
		<div
			aria-hidden
			className='relative mx-auto aspect-square w-full max-w-120'
		>
			<div className='absolute inset-[34%] rounded-full bg-primary/60 blur-3xl' />
			<Ring
				inset='inset-0'
				items={categories.slice(0, 6)}
				ring={OUTER}
				counter={OUTER_COUNTER}
			/>
			<Ring
				inset='inset-[19%]'
				items={categories.slice(6, 11)}
				ring={INNER}
				counter={INNER_COUNTER}
			/>
			<div className='absolute inset-[39%] flex items-center justify-center rounded-full shadow-[0_0_60px] shadow-primary/70 ring-4 ring-chart-1/50'>
				<img
					src='/logo.png'
					alt=''
					width={128}
					height={128}
					className='size-12 object-contain md:size-16'
				/>
			</div>
		</div>
	);
}

export function ServicesHero({
	categories,
}: {
	categories: ServiceCategory[];
}) {
	return (
		<section className='relative overflow-hidden'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-56 left-1/4 h-128 w-4xl rounded-full bg-primary/30 blur-[140px]'
			/>
			<div className='relative container mx-auto grid items-center gap-12 px-4 pt-16 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:pt-24 lg:pb-28'>
				<div>
					<h1 className='bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent md:text-7xl'>
						Services built around how you grow.
					</h1>
					<p className='mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						Websites, software, AI, automation and marketing from one team. Open
						any service to see what we deliver and how we work.
					</p>
					<div className='mt-10 flex flex-wrap gap-3'>
						<a href='#all-services' className={buttonVariants({ size: 'lg' })}>
							Explore services
						</a>
						<a
							href='/contact'
							className={buttonVariants({ size: 'lg', variant: 'outline' })}
						>
							Talk to us
						</a>
					</div>
				</div>
				<div className='hidden lg:block'>
					<Orbit categories={categories} />
				</div>
			</div>
		</section>
	);
}
