import { IconArrowRight, IconCheck } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { homeServiceCards } from '@/data/home';
import { SectionHeading } from './section-heading';

export function Services() {
	return (
		<section
			id='services'
			className='border-b border-border bg-background py-20 lg:py-24'
		>
			<div className='container mx-auto px-4'>
				<div className='flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between'>
					<SectionHeading
						eyebrow='What we do'
						title={
							<>
								Everything you need to{' '}
								<span className='text-brand-accent'>grow online</span>.
							</>
						}
						description='From the first line of code to the campaigns that bring people in. One team, end to end.'
					/>
					<Link
						to='/services'
						className={buttonVariants({ variant: 'outline' })}
					>
						All services <IconArrowRight className='size-4' />
					</Link>
				</div>

				<div className='mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
					{homeServiceCards.map((service, index) => (
						<Card
							key={service.title}
							data-reveal
							data-reveal-delay={index * 60}
							className='group h-full border border-border transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5'
						>
							<CardHeader>
								<div className='flex items-start justify-between gap-3'>
									<span className='flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary'>
										<service.icon
											className='size-5'
											stroke={1.75}
											aria-hidden
										/>
									</span>
									<Badge variant='outline' className='font-mono text-[10px]'>
										0{index + 1}
									</Badge>
								</div>
								<CardTitle className='mt-4 text-lg'>{service.title}</CardTitle>
								<CardDescription>{service.blurb}</CardDescription>
							</CardHeader>
							<CardContent className='mt-auto'>
								<ul className='space-y-2 border-t border-border pt-4'>
									{service.points.map((point) => (
										<li
											key={point}
											className='flex items-center gap-2 text-sm text-muted-foreground'
										>
											<IconCheck
												className='size-3.5 shrink-0 text-primary'
												stroke={2.5}
												aria-hidden
											/>
											{point}
										</li>
									))}
								</ul>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}
