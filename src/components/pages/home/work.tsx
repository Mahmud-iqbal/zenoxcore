import {
	IconArrowUpRight,
	IconPlayerPause,
	IconPlayerPlay,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import Autoplay from 'embla-carousel-autoplay';
import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/components/pages/work/types';
import { Badge } from '@/components/ui/badge';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from '@/components/ui/carousel';
import { SectionHeading } from './section-heading';

export function Work({ projects }: { projects: Project[] }) {
	const autoplay = useRef(
		Autoplay({ delay: 4000, stopOnInteraction: true, stopOnMouseEnter: true }),
	);
	const [paused, setPaused] = useState(false);

	// Autoplaying content must be pausable, and reduced-motion users should
	// never get movement they did not ask for.
	useEffect(() => {
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
			autoplay.current.stop();
			setPaused(true);
		}
	}, []);

	const toggleAutoplay = () => {
		if (paused) autoplay.current.play();
		else autoplay.current.stop();
		setPaused(!paused);
	};

	if (projects.length === 0) return null;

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
					<div className='flex items-center gap-4'>
						<button
							type='button'
							onClick={toggleAutoplay}
							aria-label={paused ? 'Play work carousel' : 'Pause work carousel'}
							className='inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
						>
							{paused ? (
								<IconPlayerPlay className='size-4' aria-hidden />
							) : (
								<IconPlayerPause className='size-4' aria-hidden />
							)}
						</button>
						<Link
							to='/work'
							className='group inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline'
						>
							View all work{' '}
							<IconArrowUpRight className='size-4 transition-transform duration-200 group-hover:translate-x-0.5' />
						</Link>
					</div>
				</div>

				<Carousel
					aria-label='Selected work'
					opts={{ align: 'start', loop: projects.length > 1 }}
					plugins={[autoplay.current]}
					className='mt-14 px-1 sm:px-12'
				>
					<CarouselContent className='-ml-6'>
						{projects.map((project, index) => (
							<CarouselItem
								key={project.id}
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
												{project.homeDescription ?? project.summary}
											</p>
										</div>
									</article>
								</Link>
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
