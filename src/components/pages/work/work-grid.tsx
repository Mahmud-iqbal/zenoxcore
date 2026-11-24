import { IconArrowUpRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import type { Project } from '@/components/pages/work/types';
import { Badge } from '@/components/ui/badge';

export function WorkGrid({ projects }: { projects: Project[] }) {
	return (
		<section className='bg-background py-20 lg:py-28'>
			<div className='container mx-auto px-4'>
				<div
					data-reveal
					className='flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'
				>
					<div>
						<Badge
							variant='outline'
							className='gap-2 bg-card/60 px-3 py-1 backdrop-blur'
						>
							<span className='size-2 rounded-full bg-chart-1' aria-hidden />
							Selected work
						</Badge>
						<h1 className='mt-5 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
							Work that does{' '}
							<span className='bg-linear-to-r from-brand-accent via-primary to-chart-1 bg-clip-text text-transparent'>
								more than look good.
							</span>
						</h1>
						<p className='mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
							A few projects we're proud of. Different problems, same approach:
							understand the goal, build the right thing, measure what happens.
						</p>
					</div>
					<Badge variant='outline' className='w-fit px-3 py-1'>
						{projects.length} {projects.length === 1 ? 'project' : 'projects'}
					</Badge>
				</div>

				<div className='mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
					{projects.map((project, index) => (
						<Link
							key={project.slug}
							to='/work/$slug'
							params={{ slug: project.slug }}
							data-reveal
							data-reveal-delay={index * 70}
							className='group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
						>
							<div className='relative aspect-[4/3] overflow-hidden'>
								<Image
									src={project.image}
									alt={`${project.client} project`}
									layout='fullWidth'
									className='h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
								/>
								<Badge className='absolute top-4 right-4 bg-background/85 text-foreground backdrop-blur'>
									{project.result}
								</Badge>
							</div>
							<div className='p-6'>
								<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
									{project.category}
								</p>
								<h2 className='mt-3 font-heading text-xl font-semibold text-foreground'>
									{project.client}
								</h2>
								<p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
									{project.summary}
								</p>
								<div className='mt-5 flex items-center justify-between border-t border-border pt-4'>
									<span className='text-sm font-medium text-foreground'>
										View case study
									</span>
									<IconArrowUpRight
										className='size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
										aria-hidden
									/>
								</div>
							</div>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
}
