import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { stats } from '@/data/home';

// "50+" -> { to: 50, suffix: '+' }. Values like "1 day" aren't worth counting, so they stay static.
function parseCount(value: string) {
	const match = value.match(/^(\d+)(.*)$/);
	const to = match ? Number(match[1]) : 0;
	return match && to > 1 ? { to, suffix: match[2] } : null;
}

function StatValue({ value }: { value: string }) {
	const ref = useRef<HTMLElement>(null);
	const inView = useInView(ref, { once: true, amount: 0.6 });
	const reduce = useReducedMotion();

	useEffect(() => {
		const el = ref.current;
		const count = parseCount(value);
		if (!inView || reduce || !el || !count) return;

		el.textContent = `0${count.suffix}`;
		const controls = animate(0, count.to, {
			duration: 1,
			ease: [0.22, 1, 0.36, 1],
			onUpdate: (v) => {
				el.textContent = `${Math.round(v)}${count.suffix}`;
			},
		});
		return () => controls.stop();
	}, [inView, reduce, value]);

	// The final value is rendered on the server, so crawlers and no-JS users always see it.
	return (
		<dd
			ref={ref}
			className='bg-linear-to-b from-foreground to-brand-accent bg-clip-text text-5xl font-semibold tracking-tight text-transparent tabular-nums lg:text-6xl'
		>
			{value}
		</dd>
	);
}

export default function Stats() {
	return (
		<section
			aria-labelledby='stats-heading'
			className='container mx-auto px-4 pt-20 lg:pt-28'
		>
			<h2 id='stats-heading' className='sr-only'>
				ZenoxCore in numbers
			</h2>
			<Card className='bg-linear-to-br from-primary/25 via-card to-card'>
				<CardContent className='py-6 lg:py-10'>
					<dl className='grid grid-cols-2 gap-y-10 lg:grid-cols-4'>
						{stats.map((s) => (
							<div
								key={s.label}
								className='flex flex-col-reverse items-center gap-2 px-4 text-center lg:border-l lg:first:border-0'
							>
								<dt className='text-sm text-muted-foreground'>{s.label}</dt>
								<StatValue value={s.value} />
							</div>
						))}
					</dl>
				</CardContent>
			</Card>
		</section>
	);
}
