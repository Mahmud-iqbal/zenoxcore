import { IconArrowLeft, IconArrowRight, IconQuote } from '@tabler/icons-react';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import * as m from 'motion/react-m';
import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
	Carousel,
	type CarouselApi,
	CarouselContent,
	CarouselItem,
} from '@/components/ui/carousel';
import { testimonials } from '@/data/home';
import { Head } from './sections';

const initials = (name: string) =>
	name
		.split(' ')
		.map((n) => n[0])
		.slice(0, 2)
		.join('');

export default function Testimonials() {
	const [api, setApi] = useState<CarouselApi>();

	return (
		<LazyMotion features={domAnimation} strict>
			<MotionConfig reducedMotion='user'>
				<section
					aria-labelledby='home-testimonials'
					className='container mx-auto px-4 py-20 lg:py-28'
				>
					<Head id='home-testimonials' title='What clients say' />

					<m.div
						initial={{ opacity: 0, y: 24 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.15 }}
						transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
						className='mt-10 md:mt-24'
					>
						<Carousel
							opts={{ align: 'start', loop: true }}
							setApi={setApi}
							aria-label='Client testimonials'
						>
							<CarouselContent className='-ml-4'>
								{testimonials.map((t) => (
									<CarouselItem
										key={t.quote}
										className='pl-4 md:basis-1/2 lg:basis-1/3'
									>
										<Card className='h-full'>
											<CardContent className='h-full'>
												<figure className='flex h-full flex-col'>
													<IconQuote
														className='size-9 text-chart-1'
														aria-hidden
													/>
													<blockquote className='mt-4 flex-1 text-lg leading-relaxed'>
														{t.quote}
													</blockquote>
													<figcaption className='mt-8 flex items-center gap-3'>
														<Avatar aria-hidden className='size-12'>
															<AvatarFallback>
																{initials(t.name)}
															</AvatarFallback>
														</Avatar>
														<div>
															<p className='font-medium'>{t.name}</p>
															<p className='text-sm text-muted-foreground'>
																{t.role}
															</p>
														</div>
													</figcaption>
												</figure>
											</CardContent>
										</Card>
									</CarouselItem>
								))}
							</CarouselContent>
						</Carousel>

						<div className='mt-6 flex justify-end gap-2'>
							<Button
								variant='outline'
								size='icon'
								aria-label='Previous testimonials'
								onClick={() => api?.scrollPrev()}
							>
								<IconArrowLeft aria-hidden />
							</Button>
							<Button
								variant='outline'
								size='icon'
								aria-label='Next testimonials'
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
