import { IconCheck } from '@tabler/icons-react';
import {
	domAnimation,
	LazyMotion,
	MotionConfig,
	type Variants,
} from 'motion/react';
import * as m from 'motion/react-m';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
} from '@/components/ui/card';
import { engagement } from '@/data/home';
import { Head } from './sections';

const ease = [0.22, 1, 0.36, 1] as const;
const list: Variants = {
	hidden: {},
	show: { transition: { staggerChildren: 0.1 } },
};
const item: Variants = {
	hidden: { opacity: 0, y: 20 },
	show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

export function Engagement() {
	return (
		<LazyMotion features={domAnimation} strict>
			<MotionConfig reducedMotion='user'>
				<section
					aria-labelledby='home-engagement'
					className='border-y border-border bg-card/40'
				>
					<div className='container mx-auto px-4 py-20 lg:py-28'>
						<Head
							id='home-engagement'
							title='Two ways to work with us'
							text='Start with a project, or keep a team on call. You can switch as your needs change.'
						/>

						{/* Both options are visible at once: easier to compare, and all of the text is in the HTML. */}
						<m.ul
							variants={list}
							initial='hidden'
							whileInView='show'
							viewport={{ once: true, amount: 0.15 }}
							className='mt-10 grid gap-4 md:grid-cols-2'
						>
							{engagement.map((e) => (
								<m.li key={e.value} variants={item}>
									<Card className='h-full bg-linear-to-br from-primary/20 via-card to-card'>
										<CardHeader>
											<h3 className='text-2xl font-semibold tracking-tight md:text-3xl'>
												{e.label}
											</h3>
											<p className='mt-2 max-w-xl text-lg leading-snug font-medium text-balance'>
												{e.title}
											</p>
											<CardDescription className='mt-1 max-w-xl text-base'>
												{e.description}
											</CardDescription>
										</CardHeader>
										<CardContent className='flex flex-1 flex-col gap-6'>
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
											<dl className='mt-auto border-t border-border pt-4'>
												<dt className='text-sm text-muted-foreground'>
													Best for
												</dt>
												<dd className='mt-1 text-lg'>{e.bestFor}</dd>
											</dl>
										</CardContent>
									</Card>
								</m.li>
							))}
						</m.ul>
					</div>
				</section>
			</MotionConfig>
		</LazyMotion>
	);
}
