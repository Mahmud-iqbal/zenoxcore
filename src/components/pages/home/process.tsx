import {
	domAnimation,
	LazyMotion,
	MotionConfig,
	type Variants,
} from 'motion/react';
import * as m from 'motion/react-m';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader } from '@/components/ui/card';
// Renamed on import: a bare `process` shadows the Node/Vite global.
import { process as steps } from '@/data/home';
import { Head } from './sections';

const ease = [0.22, 1, 0.36, 1] as const;

// Cards appear left to right; each one then draws its connector to the next step.
const list: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.1 } },
};
const card: Variants = {
	hidden: { opacity: 0, y: 20 },
	show: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.5, ease, delayChildren: 0.25 },
	},
};
const connector: Variants = {
	hidden: { scaleX: 0 },
	show: { scaleX: 1, transition: { duration: 0.4, ease } },
};

export function Process() {
	return (
		<LazyMotion features={domAnimation} strict>
			<MotionConfig reducedMotion='user'>
				<section
					aria-labelledby='home-process'
					className='border-y border-border bg-card/40'
				>
					<div className='container mx-auto px-4 py-20 lg:py-28'>
						<Head
							id='home-process'
							title='From first call to live and supported'
							text='The same five steps on every project, so you always know what happens next.'
						/>

						<m.ol
							variants={list}
							initial='hidden'
							whileInView='show'
							viewport={{ once: true, amount: 0.15 }}
							className='mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-5'
						>
							{steps.map((s, i) => (
								<m.li
									key={s.title}
									variants={card}
									// Five steps in two columns would leave an orphan, so the last one spans both.
									className='relative md:max-lg:last:col-span-2'
								>
									<Card className='h-full'>
										<CardHeader>
											<div className='flex items-center justify-between'>
												<span className='flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-brand-accent text-primary-foreground shadow-lg shadow-primary/30'>
													<s.icon className='size-6' aria-hidden />
												</span>
												<Badge variant='outline'>Step {i + 1}</Badge>
											</div>
											<h3 className='mt-4 text-xl leading-snug font-semibold tracking-tight'>
												{s.title}
											</h3>
											<CardDescription>{s.body}</CardDescription>
										</CardHeader>
									</Card>

									{i < steps.length - 1 && (
										<m.span
											aria-hidden
											variants={connector}
											className='absolute top-10 left-full hidden h-px w-4 origin-left bg-linear-to-r from-primary to-transparent lg:block'
										/>
									)}
								</m.li>
							))}
						</m.ol>
					</div>
				</section>
			</MotionConfig>
		</LazyMotion>
	);
}
