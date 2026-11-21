import { IconArrowUpRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import Autoplay from 'embla-carousel-autoplay';
import { useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel';
import { homeProjectCards } from '@/data/home';
import { SectionHeading } from './section-heading';

export function Work() {
	const autoplay = useRef(
		Autoplay({ delay: 4000, stopOnInteraction: true, stopOnMouseEnter: true }),
	);

	return (
		<section
			id='work'
			className='section-light border-b border-border bg-background py-20 lg:py-28'
		>
			<div className='container mx-auto px-4'>
				<div className='flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'>
					<SectionHeading
						eyebrow='Selected work'
						title="A few things we're proud of."
						description='Different problems, same approach: understand the goal, build the right thing, measure what happens.'
						className='max-w-3xl'
					/>
					<Link
						to='/work'
						className='group inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline'
					>
						View all work{' '}
						<IconArrowUpRight className='size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
					</Link>
				</div>

				<Carousel
					opts={{ align: 'start', loop: true }}
					plugins={[autoplay.current]}
					className='mt-14 px-1 sm:px-12'
				>
					<CarouselContent className='-ml-6'>
						{homeProjectCards.map((project, index) => (
							<CarouselItem
								key={project.title}
								className='pl-6 md:basis-1/2 lg:basis-1/3'
							>
								<Link
									to='/work/$slug'
									params={{ slug: project.slug }}
									className='block h-full rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
								>
									<article
										data-reveal
										data-reveal-delay={index * 70}
										className='group h-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-transform duration-300 hover:-translate-y-1'
									>
										<div className='relative aspect-[4/3] overflow-hidden'>
											<Image
												src={project.image}
												alt={`${project.title} project`}
												layout='fullWidth'
												className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
											/>
											<Badge className='absolute top-4 right-4 bg-background/80 text-foreground backdrop-blur'>
												{project.result}
											</Badge>
										</div>
										<div className='p-6'>
											<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
												{project.category}
											</p>
											<h3 className='mt-3 font-heading text-xl font-semibold text-foreground'>
												{project.title}
											</h3>
											<p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
												{project.description}
											</p>
										</div>
									</article>
								</Link>
							</CarouselItem>
						))}
					</CarouselContent>
					<CarouselPrevious />
					<CarouselNext />
				</Carousel>
			</div>
		</section>
	);
}
