import { IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { featuredWork } from '@/data/home';
import { cn } from '@/lib/utils';
import { Head } from './sections';

export function FeaturedWork() {
	return (
		<section
			aria-labelledby='home-work'
			className='container mx-auto px-4 pb-20 lg:pb-28'
		>
			<div className='flex flex-wrap items-end justify-between gap-6'>
				<Head
					id='home-work'
					title='Recent work'
					text='A few of the things we have shipped for teams like yours.'
				/>
				<Link
					to='/work'
					preload='intent'
					className={cn(
						buttonVariants({ variant: 'outline', size: 'lg' }),
						'w-fit',
					)}
				>
					See all work
					<IconArrowRight className='size-4' aria-hidden />
				</Link>
			</div>
			<ul className='mt-12 grid gap-4 md:grid-cols-3'>
				{featuredWork.map((w) => (
					<li key={w.title}>
						<Link
							to='/work'
							preload='intent'
							className='group block h-full focus-visible:outline-none'
						>
							<Card className='h-full transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
								<CardContent>
									{/* Screenshot placeholder: swap for a real image */}
									<div
										className='relative aspect-16/10 overflow-hidden rounded-xl p-4'
										style={{
											background: `linear-gradient(150deg, oklch(0.38 0.15 ${w.hue}), oklch(0.2 0.05 ${w.hue}))`,
										}}
									>
										<div className='h-3 w-1/3 rounded-full bg-white/30' />
										<div className='mt-3 h-2 w-1/2 rounded-full bg-white/15' />
										<div className='mt-6 grid grid-cols-3 gap-2'>
											<div className='h-14 rounded-lg bg-white/15' />
											<div className='h-14 rounded-lg bg-white/10' />
											<div className='h-14 rounded-lg bg-chart-1/40' />
										</div>
									</div>
								</CardContent>
								<CardHeader>
									<Badge variant='secondary' className='w-fit'>
										{w.category}
									</Badge>
									<CardTitle className='mt-2 text-xl'>{w.title}</CardTitle>
									<CardDescription>{w.summary}</CardDescription>
								</CardHeader>
								<CardFooter className='gap-1.5'>
									{w.tags.map((t) => (
										<Badge key={t} variant='outline'>
											{t}
										</Badge>
									))}
								</CardFooter>
							</Card>
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
