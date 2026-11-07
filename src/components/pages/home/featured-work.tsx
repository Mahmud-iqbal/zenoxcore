import { IconArrowRight, IconBriefcase2 } from '@tabler/icons-react';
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
import { cn } from '@/lib/utils';
import type { WorkProject } from '@/lib/work';
import { Head } from './sections';

export function FeaturedWork({ projects }: { projects: WorkProject[] }) {
	const featuredProjects = projects.filter((project) => project.featured);
	if (featuredProjects.length === 0) return null;

	return (
		<section
			aria-labelledby='home-work'
			className='container mx-auto px-4 pb-20 lg:pb-28'
		>
			<div className='flex flex-wrap items-end justify-between gap-6'>
				<Head
					id='home-work'
					title='Featured work'
					text='A featured project from our portfolio.'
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
				{featuredProjects.map((project) => (
					<li key={project.id}>
						<Link
							to='/work/$id'
							params={{ id: String(project.id) }}
							preload='intent'
							className='group block h-full focus-visible:outline-none'
						>
							<Card className='h-full transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
								<CardContent>
									<div className='relative flex aspect-16/10 items-center justify-center overflow-hidden rounded-xl bg-muted'>
										{project.image ? (
											<img
												src={project.image}
												alt={`${project.title} project`}
												className='absolute inset-0 size-full object-cover'
											/>
										) : (
											<div className='flex flex-col items-center gap-2 text-muted-foreground'>
												<IconBriefcase2 className='size-8' aria-hidden />
												<span className='text-sm'>Project case study</span>
											</div>
										)}
									</div>
								</CardContent>
								<CardHeader>
									<Badge variant='secondary' className='w-fit'>
										{project.category}
									</Badge>
									<CardTitle className='mt-2 text-xl'>
										{project.title}
									</CardTitle>
									<CardDescription>{project.summary}</CardDescription>
								</CardHeader>
								<CardFooter className='gap-1.5'>
									{project.tags.map((tag) => (
										<Badge key={tag} variant='outline'>
											{tag}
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
