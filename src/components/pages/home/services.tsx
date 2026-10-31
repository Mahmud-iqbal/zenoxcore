import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import Autoplay from 'embla-carousel-autoplay';
import { Badge } from '@/components/ui/badge';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
} from '@/components/ui/carousel';
import { categories, flatItems } from '@/data/services';
import { Head } from './sections';

const HUES = [305, 285, 320, 295, 275, 330];

export default function Services() {
	return (
		<section
			aria-labelledby='home-services'
			className='container mx-auto px-4 py-14 sm:py-20 lg:py-28'
		>
			<Head
				id='home-services'
				title='Everything from first website to automated operations'
			/>
			<Carousel
				opts={{ align: 'start' }}
				plugins={[
					Autoplay({
						delay: 5000,
					}),
				]}
				className='mt-10 md:mt-24'
			>
				<CarouselContent className='-ml-4 py-2'>
					{categories.slice(0, 6).map((c, i) => (
						<CarouselItem
							key={c.slug}
							className='basis-[82%] pl-4 min-[480px]:basis-88 sm:basis-84'
						>
							<Link
								to='/services/$slug'
								params={{ slug: c.slug }}
								preload='intent'
								style={{
									background: `linear-gradient(165deg, oklch(0.34 0.14 ${HUES[i]}), oklch(0.18 0.045 ${HUES[i]}) 65%)`,
								}}
								className={`group relative flex h-104 sm:h-112 flex-col overflow-hidden rounded-3xl border border-white/10 p-5 transition-transform duration-300 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-7 md:hover:-translate-y-1`}
							>
								<c.icon
									aria-hidden
									stroke={1}
									className='pointer-events-none absolute -right-8 -bottom-10 size-56 text-white/10 transition-transform duration-500 sm:-right-10 sm:-bottom-12 sm:size-72 md:group-hover:scale-110 md:group-hover:-rotate-6'
								/>
								<div className='relative flex items-start justify-between'>
									<div className='flex size-12 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur sm:size-14'>
										<c.icon className='size-6 sm:size-7' aria-hidden />
									</div>
									<span className='flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors group-hover:bg-chart-1 group-hover:text-background sm:size-10'>
										<IconArrowUpRight
											className='size-4 sm:size-5'
											aria-hidden
										/>
									</span>
								</div>
								<h3 className='relative mt-auto text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl'>
									{c.name}
								</h3>
								<p className='relative mt-2 line-clamp-3 text-sm leading-relaxed text-white/70 sm:mt-3'>
									{c.blurb}
								</p>
								<div className='relative mt-4 flex flex-wrap gap-1.5 sm:mt-5'>
									{flatItems(c)
										.slice(0, 3)
										.map((s) => (
											<Badge
												key={s}
												variant='secondary'
												className='bg-black/30 text-white/85'
											>
												{s}
											</Badge>
										))}
								</div>
							</Link>
						</CarouselItem>
					))}

					<CarouselItem className='basis-[82%] pl-4 min-[480px]:basis-88 sm:basis-84'>
						<Link
							to='/services'
							preload='intent'
							className={`group flex h-104 sm:h-112 flex-col items-start justify-end rounded-3xl border-2 border-dashed border-border p-5 transition-colors hover:border-primary hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-7`}
						>
							<span className='flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1 sm:size-14'>
								<IconArrowRight className='size-6 sm:size-7' aria-hidden />
							</span>
							<span className='mt-5 text-2xl font-semibold tracking-tight text-balance sm:mt-6 sm:text-3xl'>
								See all {categories.length} services
							</span>
							<span className='mt-2 text-sm text-muted-foreground sm:text-base'>
								Websites to AI agents to ongoing support.
							</span>
						</Link>
					</CarouselItem>
				</CarouselContent>
			</Carousel>
		</section>
	);
}
