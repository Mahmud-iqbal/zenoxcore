import { IconCheck } from '@tabler/icons-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { homeValues } from '@/data/about';
import { homePromises } from '@/data/home';
import { SectionHeading } from './section-heading';

export function Values() {
	return (
		<section
			id='about'
			className='border-b border-border bg-background py-20 lg:py-24'
		>
			<div className='container mx-auto grid gap-12 px-4 lg:grid-cols-2 lg:items-center'>
				<div>
					<SectionHeading
						eyebrow='Why ZenoxCore'
						title={
							<>
								Built to <span className='text-brand-accent'>ship</span>, not
								just to show.
							</>
						}
						description='Strategy, design and engineering for brands serious about their digital presence.'
					/>
					<ul data-reveal data-reveal-delay='80' className='mt-9 space-y-4'>
						{homePromises.map((promise) => (
							<li key={promise} className='flex items-start gap-3'>
								<span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
									<IconCheck className='size-3' stroke={2.5} aria-hidden />
								</span>
								<span className='text-sm text-foreground'>{promise}</span>
							</li>
						))}
					</ul>
				</div>

				<div className='grid gap-4 sm:grid-cols-2'>
					{homeValues.map((value, index) => (
						<Card
							key={value.title}
							data-reveal
							data-reveal-delay={index * 70}
							className='border border-border transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5'
						>
							<CardHeader>
								<span className='flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary'>
									<value.icon className='size-5' stroke={1.75} aria-hidden />
								</span>
								<CardTitle className='mt-3 text-base'>{value.title}</CardTitle>
							</CardHeader>
							<CardContent>
								<p className='text-sm leading-relaxed text-muted-foreground'>
									{value.body}
								</p>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}
