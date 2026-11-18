import { homeProcessSteps } from '@/data/home';
import { SectionHeading } from './section-heading';

export function Process() {
	return (
		<section
			id='process'
			className='border-b border-border bg-background py-20 lg:py-24'
		>
			<div className='container mx-auto px-4'>
				<SectionHeading
					align='center'
					eyebrow='How we work'
					title='A clear path from idea to launch.'
					description="No black boxes. You always know what we're doing, why, and what comes next."
				/>

				<div className='relative mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5'>
					<div
						aria-hidden
						className='absolute top-7 right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent lg:block'
					/>
					{homeProcessSteps.map((step, index) => (
						<div
							key={step.title}
							data-reveal
							data-reveal-delay={index * 70}
							className='relative rounded-xl border border-border bg-card p-5 shadow-sm transition-transform duration-300 hover:-translate-y-0.5'
						>
							<div className='flex items-center justify-between'>
								<span className='relative z-10 flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground'>
									{String(index + 1).padStart(2, '0')}
								</span>
								<step.icon
									className='size-5 text-primary/70'
									stroke={1.5}
									aria-hidden
								/>
							</div>
							<h3 className='mt-5 font-heading font-semibold text-foreground'>
								{step.title}
							</h3>
							<p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
								{step.body}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
