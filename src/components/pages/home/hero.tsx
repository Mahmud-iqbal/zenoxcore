import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import type { CSSProperties, PointerEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/content/brand';

// Registered properties let the spotlight glide instead of jump.
const CSS = `
@property --lx { syntax: '<length-percentage>'; inherits: true; initial-value: 72%; }
@property --ly { syntax: '<length-percentage>'; inherits: true; initial-value: 50%; }
.zx-hero { transition: --lx .35s ease-out, --ly .35s ease-out; }
@media (prefers-reduced-motion: reduce) { .zx-hero { transition: none; } }
`;

function Scene({ lit }: { lit: boolean }) {
	const gold = 'var(--chart-1)';
	const base: CSSProperties = {
		stroke: lit ? 'var(--brand-accent)' : 'var(--muted-foreground)',
		strokeWidth: lit ? 1.75 : 1.25,
		strokeDasharray: lit ? undefined : '3 7',
		fill: lit ? 'color-mix(in oklab, var(--primary) 24%, transparent)' : 'none',
		opacity: lit ? 1 : 0.55,
	};
	const hi: CSSProperties = lit
		? {
				stroke: gold,
				fill: 'color-mix(in oklab, var(--chart-1) 30%, transparent)',
			}
		: {};
	const noFill: CSSProperties = { fill: 'none' };
	const label: CSSProperties = {
		fill: 'var(--foreground)',
		fontSize: 14,
		fontWeight: 600,
	};

	return (
		// biome-ignore lint/a11y/noSvgWithoutTitle: this is fine
		<svg
			viewBox='0 0 640 520'
			className={cn(
				'pointer-events-none absolute top-1/2 right-0 w-full max-w-2xl -translate-y-1/2 lg:right-[3%]',
				lit &&
					'filter-[drop-shadow(0_0_14px_color-mix(in_oklab,var(--primary)_70%,transparent))]',
			)}
		>
			<g style={base}>
				<rect x='40' y='40' width='370' height='250' rx='18' />
				<line x1='40' y1='84' x2='410' y2='84' style={noFill} />
				<circle cx='64' cy='62' r='5' />
				<circle cx='82' cy='62' r='5' />
				<circle cx='100' cy='62' r='5' />
				<rect x='66' y='108' width='190' height='20' rx='6' />
				<rect x='66' y='140' width='150' height='8' rx='4' />
				<rect x='66' y='156' width='120' height='8' rx='4' />
				<rect x='66' y='182' width='96' height='30' rx='15' style={hi} />
				<rect x='290' y='108' width='94' height='104' rx='12' />
				<rect x='66' y='228' width='94' height='44' rx='10' />
				<rect x='172' y='228' width='94' height='44' rx='10' />
				<rect x='278' y='228' width='94' height='44' rx='10' />

				<rect x='440' y='40' width='170' height='140' rx='16' />
				<rect x='458' y='130' width='16' height='30' rx='3' />
				<rect x='486' y='112' width='16' height='48' rx='3' />
				<rect x='514' y='120' width='16' height='40' rx='3' />
				<rect x='542' y='94' width='16' height='66' rx='3' />
				<rect x='570' y='68' width='16' height='92' rx='3' style={hi} />
				<polyline
					points='458,100 486,86 514,92 542,66 578,48'
					style={{ ...hi, fill: 'none' }}
				/>

				<rect x='430' y='204' width='190' height='200' rx='18' />
				<rect x='448' y='226' width='110' height='28' rx='12' />
				<rect x='500' y='266' width='104' height='28' rx='12' style={hi} />
				<rect x='448' y='306' width='130' height='28' rx='12' />
				<rect x='448' y='352' width='156' height='34' rx='17' />

				<circle cx='96' cy='370' r='26' />
				<circle cx='216' cy='440' r='26' />
				<circle cx='330' cy='380' r='26' style={hi} />
				<g style={noFill}>
					<path d='M122 378 C 150 400, 170 420, 192 432' />
					<path d='M240 432 C 272 420, 296 400, 312 394' />
					<path d='M356 380 H 430' />
				</g>
			</g>
			{lit && (
				<g style={label}>
					<text x='40' y='28'>
						Websites
					</text>
					<text x='440' y='28'>
						Analytics
					</text>
					<text x='430' y='426'>
						AI agents
					</text>
					<text x='40' y='490'>
						Automation
					</text>
				</g>
			)}
		</svg>
	);
}

export function Hero() {
	const move = (e: PointerEvent<HTMLElement>) => {
		const r = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty('--lx', `${e.clientX - r.left}px`);
		e.currentTarget.style.setProperty('--ly', `${e.clientY - r.top}px`);
	};
	const reset = (e: PointerEvent<HTMLElement>) => {
		e.currentTarget.style.setProperty('--lx', '72%');
		e.currentTarget.style.setProperty('--ly', '50%');
	};

	return (
		<section
			onPointerMove={move}
			onPointerLeave={reset}
			className='zx-hero relative flex min-h-152 items-center overflow-hidden lg:min-h-176'
		>
			<style>{CSS}</style>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_center,black,transparent_80%)]'
			/>
			<div
				aria-hidden
				className='pointer-events-none absolute -top-56 left-1/3 h-136 w-240 rounded-full bg-primary/25 blur-[150px]'
			/>

			<div
				aria-hidden
				className='pointer-events-none absolute inset-0 opacity-60 lg:opacity-100'
			>
				<Scene lit={false} />
				<div className='absolute inset-0 mask-[radial-gradient(circle_280px_at_var(--lx)_var(--ly),black_30%,transparent)]'>
					<Scene lit />
				</div>
			</div>

			<div className='relative container mx-auto px-4 py-20'>
				<div className='max-w-2xl'>
					<Badge
						variant='outline'
						className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						Digital agency
					</Badge>
					<h1
						className='mt-6 bg-linear-to-b
				 from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent sm:text-6xl lg:text-7xl'
					>
						{brand.tagline}
					</h1>
					<p className='mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground'>
						We are ZenoxCore. We design and build websites, apps and products
						for teams who need the work to ship, not just to look good in a
						portfolio.
					</p>
					<div className='mt-10 flex flex-wrap items-center gap-4'>
						<Link
							to={brand.cta.href}
							preload='intent'
							className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
						>
							{brand.cta.label}
						</Link>
						<Link
							to='/work'
							preload='intent'
							className={cn(
								buttonVariants({ variant: 'outline', size: 'lg' }),
								'w-fit',
							)}
						>
							See our work
						</Link>
					</div>
					<p className='mt-8 hidden text-sm text-muted-foreground lg:block'>
						Move your cursor across the blueprint to light it up.
					</p>
				</div>
			</div>
		</section>
	);
}
