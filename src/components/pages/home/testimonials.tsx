import { IconQuote } from '@tabler/icons-react';
import type { Project } from '@/components/pages/work/types';
import { Card, CardContent } from '@/components/ui/card';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel';
import { SectionHeading } from './section-heading';

export function Testimonials({ projects }: { projects: Project[] }) {
	const testimonials = projects.flatMap((project) =>
		project.testimonial ? [project.testimonial] : [],
	);
	if (testimonials.length === 0) return null;

	return (
		<section className='section-light border-b border-border bg-background py-20 lg:py-24'>
			<div className='container mx-auto px-4'>
				<SectionHeading
					align='center'
					eyebrow='Kind words'
					title='The people we build for.'
					description='Good work is easier when the relationship is good too.'
				/>

				<Carousel
					aria-label='Client testimonials'
					opts={{ align: 'start', loop: true }}
					className='px-1 sm:px-12'
				>
					<CarouselContent>
						{testimonials.map(({ quote, name, role }, index) => (
							<CarouselItem key={name} className='md:basis-1/2 lg:basis-1/2'>
								<Card
									data-reveal
									data-reveal-delay={index * 80}
									className='h-full border border-border transition-shadow duration-300 hover:shadow-md'
								>
									<CardContent className='flex h-full flex-col'>
										<IconQuote
											className='size-7 text-primary/40'
											stroke={1.5}
											aria-hidden
										/>
										<blockquote className='mt-5 flex-1 text-sm leading-relaxed text-foreground'>
											“{quote}”
										</blockquote>
										<div className='mt-7 border-t border-border pt-5'>
											<div className='text-sm font-semibold text-foreground'>
												{name}
											</div>
											<div className='mt-0.5 text-xs text-muted-foreground'>
												{role}
											</div>
										</div>
									</CardContent>
								</Card>
							</CarouselItem>
						))}
					</CarouselContent>
					{/* loop:true means these are always scrollable. Pinning disabled
					    keeps SSR and the first client render identical. */}
					<CarouselPrevious disabled={false} />
					<CarouselNext disabled={false} />
				</Carousel>
			</div>
		</section>
	);
}
