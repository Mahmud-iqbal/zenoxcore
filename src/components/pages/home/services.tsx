import {
	IconArrowLeft,
	IconArrowRight,
	IconArrowUpRight,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import Autoplay from 'embla-carousel-autoplay';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Carousel,
	type CarouselApi,
	CarouselContent,
	CarouselItem,
} from '@/components/ui/carousel';
import { flatItems, type ServiceCategory } from '@/data/services';
import { Head } from './sections';

const HUES = [305, 285, 320, 295, 275, 330];
const ITEM = 'basis-[82%] pl-4 min-[480px]:basis-88 sm:basis-84';
const CARD = 'h-104 rounded-3xl p-5 sm:h-112 sm:p-7';

const gradient = (hue: number) =>
	`linear-gradient(165deg, oklch(0.34 0.14 ${hue}), oklch(0.18 0.045 ${hue}) 65%)`;

function ServiceCard({
	category: c,
	hue,
}: {
	category: ServiceCategory;
	hue: number;
}) {
	return (
		<article
			style={{ background: gradient(hue) }}
			className={`${CARD} group relative flex flex-col overflow-hidden border border-white/10 text-white transition-transform duration-300 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50 motion-safe:md:hover:-translate-y-1`}
		>
			<c.icon
				aria-hidden
				stroke={1}
				className='pointer-events-none absolute -right-8 -bottom-10 size-56 text-white/10 transition-transform duration-500 sm:-right-10 sm:-bottom-12 sm:size-72 motion-safe:md:group-hover:scale-110 motion-safe:md:group-hover:-rotate-6'
			/>
			<div className='relative flex items-start justify-between'>
				<div className='flex size-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur sm:size-14'>
					<c.icon className='size-6 sm:size-7' aria-hidden />
				</div>
				<span className='flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-chart-1 group-hover:text-background sm:size-10'>
					<IconArrowUpRight className='size-4 sm:size-5' aria-hidden />
				</span>
			</div>

			{/* Stretched link: the heading is the anchor text, the whole card is clickable. */}
			<h3 className='relative mt-auto text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl'>
				<Link
					to='/services/$slug'
					params={{ slug: c.slug }}
					preload='intent'
					className='outline-none after:absolute after:inset-0'
				>
					{c.name}
				</Link>
			</h3>
			<p className='relative mt-2 line-clamp-3 text-sm leading-relaxed text-white/70 sm:mt-3'>
				{c.blurb}
			</p>
			<ul className='relative mt-4 flex flex-wrap gap-1.5 sm:mt-5'>
				{flatItems(c)
					.slice(0, 3)
					.map((s) => (
						<li key={s}>
							<Badge variant='secondary' className='bg-black/30 text-white/85'>
								{s}
							</Badge>
						</li>
					))}
			</ul>
		</article>
	);
}

export default function Services({
	categories,
}: {
	categories: ServiceCategory[];
}) {
	const featured = categories.slice(0, HUES.length);
	const [api, setApi] = useState<CarouselApi>();
	const [plugins] = useState(() => [
		Autoplay({
			delay: 5000,
			playOnInit: false,
			stopOnInteraction: false,
			stopOnMouseEnter: true,
		}),
	]);

	return (
		<LazyMotion features={domAnimation} strict>
			<MotionConfig reducedMotion='user'>
				<section
					aria-labelledby='home-services'
					className='container mx-auto px-4 py-14 sm:py-20 lg:py-28'
				>
					<Head
						id='home-services'
						title='Everything from first website to automated operations'
					/>

					<m.div
						initial={{ opacity: 0, y: 24 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.15 }}
						transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
						className='mt-10 md:mt-24'
					>
						<Carousel
							opts={{ align: 'start' }}
							plugins={plugins}
							setApi={setApi}
							aria-label='Our services'
						>
							<CarouselContent className='-ml-4 py-2'>
								{featured.map((c, i) => (
									<CarouselItem key={c.slug} className={ITEM}>
										<ServiceCard category={c} hue={HUES[i]} />
									</CarouselItem>
								))}

								<CarouselItem className={ITEM}>
									<Link
										to='/services'
										preload='intent'
										className={`${CARD} group flex flex-col items-start justify-end border-2 border-dashed border-border transition-colors hover:border-primary hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
									>
										<span className='flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1 sm:size-14'>
											<IconArrowRight
												className='size-6 sm:size-7'
												aria-hidden
											/>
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

						<div className='mt-6 flex justify-end gap-2'>
							<Button
								variant='outline'
								size='icon'
								aria-label='Previous services'
								onClick={() => api?.scrollPrev()}
							>
								<IconArrowLeft aria-hidden />
							</Button>
							<Button
								variant='outline'
								size='icon'
								aria-label='Next services'
								onClick={() => api?.scrollNext()}
							>
								<IconArrowRight aria-hidden />
							</Button>
						</div>
					</m.div>
				</section>
			</MotionConfig>
		</LazyMotion>
	);
}
