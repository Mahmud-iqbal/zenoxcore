import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { WorkProjectContent } from '@/lib/work';
import { Thumb } from './thumb';

const SECTION = 'container mx-auto px-4 py-20 lg:py-28';
const RATIO = {
	wide: 'aspect-[16/10]',
	tall: 'aspect-[4/5]',
	square: 'aspect-square',
};

export function FeaturedProject({
	project,
	onOpen,
}: {
	project?: WorkProjectContent | null;
	onOpen: () => void;
}) {
	if (!project) return null;
	return (
		<section
			className='container mx-auto px-4 pt-20 lg:pt-28'
			aria-label='Featured project'
		>
			<button
				type='button'
				onClick={onOpen}
				className='group block w-full text-left focus-visible:outline-none'
			>
				<Card className='overflow-hidden bg-linear-to-br from-primary/20 via-card to-card transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
					<CardContent className='grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12'>
						<Thumb
							p={project}
							className='aspect-16/10 transition-transform duration-500 group-hover:scale-[1.02]'
						/>
						<div className='pb-2'>
							<Badge variant='secondary'>Featured · {project.category}</Badge>
							<h2 className='mt-4 text-3xl font-semibold tracking-tight text-balance md:text-4xl'>
								{project.title}
							</h2>
							<p className='mt-3 text-lg text-muted-foreground'>
								{project.summary}
							</p>
							<div className='mt-5 flex flex-wrap gap-1.5'>
								{project.tags.map((t) => (
									<Badge key={t} variant='outline'>
										{t}
									</Badge>
								))}
							</div>
							<span className='mt-8 inline-flex items-center gap-2 font-medium text-brand-accent'>
								View case study
								<IconArrowRight
									className='size-4 transition-transform group-hover:translate-x-1'
									aria-hidden
								/>
							</span>
						</div>
					</CardContent>
				</Card>
			</button>
		</section>
	);
}

export function ProjectsGrid({
	projects,
	categories,
	filter,
	onFilterChange,
	onOpen,
}: {
	projects: WorkProjectContent[];
	categories: string[];
	filter: string;
	onFilterChange: (value: string) => void;
	onOpen: (project: WorkProjectContent) => void;
}) {
	return (
		<section className={SECTION} aria-labelledby='work-all'>
			<div className='flex flex-wrap items-end justify-between gap-6'>
				<h2
					id='work-all'
					className='text-4xl font-semibold tracking-tight sm:text-5xl'
				>
					More projects
				</h2>
				<Tabs
					value={filter}
					onValueChange={(v) => onFilterChange(String(v))}
					className='max-w-full'
				>
					<TabsList className='h-auto flex-wrap justify-start gap-1 p-1'>
						{categories.map((c) => (
							<TabsTrigger key={c} value={c} className='px-4 py-2 text-sm'>
								{c}
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>
			</div>

			{projects.length === 0 ? (
				<div className='mt-12 rounded-xl border border-border bg-card/40 p-8 text-center text-sm text-muted-foreground'>
					No projects found in this category.
				</div>
			) : (
				<ul className='mt-12 columns-1 gap-4 md:columns-2 lg:columns-3'>
					{projects.map((p) => (
						<li key={p.title} className='mb-4 break-inside-avoid'>
							<button
								type='button'
								onClick={() => onOpen(p)}
								className='group relative block w-full text-left focus-visible:outline-none'
							>
								<Card className='transition-colors group-hover:ring-primary group-focus-visible:ring-primary'>
									<CardContent className='space-y-4'>
										<div className='relative overflow-hidden rounded-xl'>
											<Thumb
												p={p}
												className={cn(
													p.ratio ? RATIO[p.ratio] : 'aspect-[16/10]',
													'transition-transform duration-500 group-hover:scale-105',
												)}
											/>
											<span className='absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-background/80 text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
												<IconArrowUpRight className='size-5' aria-hidden />
											</span>
										</div>
										<div>
											<Badge variant='secondary'>{p.category}</Badge>
											<h3 className='mt-3 text-xl font-semibold tracking-tight'>
												{p.title}
											</h3>
											<p className='mt-1.5 text-sm text-muted-foreground'>
												{p.summary}
											</p>
										</div>
									</CardContent>
								</Card>
							</button>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
