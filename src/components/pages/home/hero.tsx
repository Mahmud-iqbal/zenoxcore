import {
	IconChartBar,
	IconRobot,
	IconSettingsAutomation,
	IconWorld,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import {
	domAnimation,
	LazyMotion,
	MotionConfig,
	useMotionTemplate,
	useMotionValue,
	useSpring,
	type Variants,
} from 'motion/react';
import * as m from 'motion/react-m';
import type { PointerEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/data/brand';

const SERVICES = [
	{ label: 'Websites', icon: IconWorld },
	{ label: 'Analytics', icon: IconChartBar },
	{ label: 'AI agents', icon: IconRobot },
	{ label: 'Automation', icon: IconSettingsAutomation },
] as const;

// Entrance: one quick stagger (~0.8s total). Transform + opacity only, so it stays on the GPU.
const ease = [0.22, 1, 0.36, 1] as const;
const stack: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.07 } },
};
const item: Variants = {
	hidden: { opacity: 0, y: 16 },
	show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

// Spotlight: rest position (% of the hero) and how smoothly it follows the pointer.
const REST = { x: 72, y: 50 };
const SPRING = { stiffness: 200, damping: 30 };

const DIM =
	'fill-none stroke-muted-foreground opacity-55 [stroke-dasharray:3_7] [stroke-width:1.25]';
const LIT = 'fill-primary/25 stroke-(color:--brand-accent) [stroke-width:1.75]';

function Scene({ lit = false }: { lit?: boolean }) {
	const hi = lit ? 'fill-chart-1/30 stroke-chart-1' : undefined;
	const hiLine = lit ? 'stroke-chart-1' : undefined;

	return (
		<svg
			viewBox='0 0 640 520'
			aria-hidden='true'
			focusable='false'
			className={cn(
				'absolute top-1/2 right-0 w-full max-w-2xl -translate-y-1/2 lg:right-[3%]',
				lit &&
					'filter-[drop-shadow(0_0_14px_color-mix(in_oklab,var(--primary)_70%,transparent))]',
			)}
		>
			<g className={lit ? LIT : DIM}>
				{/* Website */}
				<rect x='40' y='40' width='370' height='250' rx='18' />
				<line x1='40' y1='84' x2='410' y2='84' className='fill-none' />
				<circle cx='64' cy='62' r='5' />
				<circle cx='82' cy='62' r='5' />
				<circle cx='100' cy='62' r='5' />
				<rect x='66' y='108' width='190' height='20' rx='6' />
				<rect x='66' y='140' width='150' height='8' rx='4' />
				<rect x='66' y='156' width='120' height='8' rx='4' />
				<rect x='66' y='182' width='96' height='30' rx='15' className={hi} />
				<rect x='290' y='108' width='94' height='104' rx='12' />
				<rect x='66' y='228' width='94' height='44' rx='10' />
				<rect x='172' y='228' width='94' height='44' rx='10' />
				<rect x='278' y='228' width='94' height='44' rx='10' />

				{/* Analytics */}
				<rect x='440' y='40' width='170' height='140' rx='16' />
				<rect x='458' y='130' width='16' height='30' rx='3' />
				<rect x='486' y='112' width='16' height='48' rx='3' />
				<rect x='514' y='120' width='16' height='40' rx='3' />
				<rect x='542' y='94' width='16' height='66' rx='3' />
				<rect x='570' y='68' width='16' height='92' rx='3' className={hi} />
				<polyline
					points='458,100 486,86 514,92 542,66 578,48'
					className={cn('fill-none', hiLine)}
				/>

				{/* AI agent chat */}
				<rect x='430' y='204' width='190' height='200' rx='18' />
				<rect x='448' y='226' width='110' height='28' rx='12' />
				<rect x='500' y='266' width='104' height='28' rx='12' className={hi} />
				<rect x='448' y='306' width='130' height='28' rx='12' />
				<rect x='448' y='352' width='156' height='34' rx='17' />

				{/* Automation flow */}
				<circle cx='96' cy='370' r='26' />
				<circle cx='216' cy='440' r='26' />
				<circle cx='330' cy='380' r='26' className={hi} />
				<g className='fill-none'>
					<path d='M122 378 C 150 400, 170 420, 192 432' />
					<path d='M240 432 C 272 420, 296 400, 312 394' />
					<path d='M356 380 H 430' />
				</g>
			</g>

			{lit && (
				<g className='fill-foreground text-sm font-semibold'>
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
	const x = useMotionValue(REST.x);
	const y = useMotionValue(REST.y);
	const lx = useSpring(x, SPRING);
	const ly = useSpring(y, SPRING);
	const mask = useMotionTemplate`radial-gradient(circle 280px at ${lx}% ${ly}%, black 30%, transparent)`;

	const onMove = (e: PointerEvent<HTMLElement>) => {
		const r = e.currentTarget.getBoundingClientRect();
		x.set(((e.clientX - r.left) / r.width) * 100);
		y.set(((e.clientY - r.top) / r.height) * 100);
	};
	const onLeave = () => {
		x.set(REST.x);
		y.set(REST.y);
	};

	return (
		<LazyMotion features={domAnimation} strict>
			<MotionConfig reducedMotion='user'>
				<section
					aria-labelledby='hero-heading'
					onPointerMove={onMove}
					onPointerLeave={onLeave}
					className='relative flex min-h-152 items-center overflow-hidden lg:min-h-176'
				>
					<div
						aria-hidden
						className='pointer-events-none absolute -top-56 left-1/3 h-136 w-240 rounded-full bg-primary/25 blur-[150px]'
					/>

					{/* Decorative scene: dim outline everywhere, lit version revealed under the pointer. */}
					<m.div
						aria-hidden
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.8, delay: 0.1 }}
						className='pointer-events-none absolute inset-0'
					>
						<div className='absolute inset-0 opacity-60 lg:opacity-100'>
							<Scene />
							<m.div
								style={{ maskImage: mask, WebkitMaskImage: mask }}
								className='absolute inset-0'
							>
								<Scene lit />
							</m.div>
						</div>
					</m.div>

					<div className='relative container mx-auto px-4 py-20'>
						<m.div
							variants={stack}
							initial='hidden'
							animate='show'
							className='max-w-2xl'
						>
							<m.div variants={item}>
								<Badge
									variant='outline'
									className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
								>
									<span
										className='size-2 rounded-full bg-chart-1'
										aria-hidden
									/>
									Digital agency
								</Badge>
							</m.div>

							<m.h1
								id='hero-heading'
								variants={item}
								className='mt-6 bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent sm:text-6xl lg:text-7xl'
							>
								Turn your website into your best salesperson.
							</m.h1>

							<m.p
								variants={item}
								className='mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground'
							>
								ZenoxCore designs, builds and optimizes websites that convert,
								then adds analytics, AI agents and automation to keep them
								improving.
							</m.p>

							<m.div
								variants={item}
								className='mt-10 flex flex-wrap items-center gap-4'
							>
								<Link
									to={brand.cta.href}
									preload='intent'
									className={buttonVariants({ size: 'lg' })}
								>
									{brand.cta.label}
								</Link>
								<Link
									to='/work'
									preload='intent'
									className={buttonVariants({ variant: 'outline', size: 'lg' })}
								>
									See our work
								</Link>
							</m.div>

							<m.ul
								variants={item}
								aria-label='What we do'
								className='mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground'
							>
								{SERVICES.map(({ label, icon: Icon }) => (
									<li key={label} className='flex items-center gap-2'>
										<Icon
											className='size-4 text-chart-1'
											stroke={1.75}
											aria-hidden
										/>
										{label}
									</li>
								))}
							</m.ul>
						</m.div>
					</div>
				</section>
			</MotionConfig>
		</LazyMotion>
	);
}
