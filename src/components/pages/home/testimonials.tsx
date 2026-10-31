import { IconQuote } from '@tabler/icons-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
} from '@/components/ui/carousel';
import { testimonials } from '@/data/home';
import { Head } from './sections';

export default function Testimonials() {
	return (
		<section
			className='container mx-auto px-4 py-20 lg:py-28'
			aria-labelledby='home-testimonials'
		>
			<Head id='home-testimonials' title='What clients say' />
			<Carousel opts={{ align: 'start', loop: true }} className='mt-24'>
				<CarouselContent className='-ml-4'>
					{testimonials.map((t, i) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: this is fine
						<CarouselItem key={i} className='pl-4 md:basis-1/2 lg:basis-1/3'>
							<Card className='h-full'>
								<CardContent className='flex h-full flex-col'>
									<IconQuote className='size-9 text-chart-1' aria-hidden />
									<blockquote className='mt-4 flex-1 text-lg leading-relaxed'>
										{t.quote}
									</blockquote>
									<div className='mt-8 flex items-center gap-3'>
										<Avatar className='size-12'>
											<AvatarFallback>
												{t.name
													.split(' ')
													.map((n) => n[0])
													.join('')}
											</AvatarFallback>
										</Avatar>
										<div>
											<p className='font-medium'>{t.name}</p>
											<p className='text-sm text-muted-foreground'>{t.role}</p>
										</div>
									</div>
								</CardContent>
							</Card>
						</CarouselItem>
					))}
				</CarouselContent>
			</Carousel>
		</section>
	);
}
