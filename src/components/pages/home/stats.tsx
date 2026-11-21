import { CountUp } from '@/components/motion/count-up';
import { homeStats } from '@/data/stats';

export function Stats() {
	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto px-4'>
				<div className='grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border/60 lg:grid-cols-4'>
					{homeStats.map((stat, index) => (
						<div
							key={stat.label}
							data-reveal
							data-reveal-delay={index * 70}
							className='bg-background px-6 py-10 text-center sm:py-12'
						>
							<div className='font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl'>
								<CountUp value={stat.value} />
							</div>
							<div className='mt-3 text-sm text-muted-foreground'>
								{stat.label}
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
