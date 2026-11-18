import { IconCheck } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { engagementOptions } from '@/data/home';
import { SectionHeading } from './section-heading';

export function Engagement() {
	return (
		<section
			id='engagement'
			className='border-b border-border bg-background py-20 lg:py-24'
		>
			<div className='container mx-auto px-4'>
				<SectionHeading
					align='center'
					eyebrow='Ways to work together'
					title='Pick the shape that fits.'
					description='A one-off build with a clear finish line, or a team that stays on and keeps improving things.'
				/>

				<Tabs
					data-reveal
					defaultValue={engagementOptions[0]?.value}
					className='mt-12'
				>
					<TabsList className='mx-auto'>
						{engagementOptions.map((option) => (
							<TabsTrigger key={option.value} value={option.value}>
								{option.label}
							</TabsTrigger>
						))}
					</TabsList>

					{engagementOptions.map((option) => (
						<TabsContent
							key={option.value}
							value={option.value}
							className='mt-6'
						>
							<div className='rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10'>
								<Badge variant='secondary'>{option.label}</Badge>
								<h3 className='mt-5 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
									{option.title}
								</h3>
								<p className='mt-3 max-w-2xl text-muted-foreground'>
									{option.description}
								</p>

								<div className='mt-8 grid gap-8 sm:grid-cols-2'>
									<ul className='space-y-3'>
										{option.points.map((point) => (
											<li key={point} className='flex items-start gap-3'>
												<span className='mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'>
													<IconCheck
														className='size-3'
														stroke={2.5}
														aria-hidden
													/>
												</span>
												<span className='text-sm text-foreground'>{point}</span>
											</li>
										))}
									</ul>
									<div className='rounded-xl border border-border bg-muted/40 p-5'>
										<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
											Best for
										</p>
										<p className='mt-3 text-sm leading-relaxed text-muted-foreground'>
											{option.bestFor}
										</p>
									</div>
								</div>
							</div>
						</TabsContent>
					))}
				</Tabs>
			</div>
		</section>
	);
}
