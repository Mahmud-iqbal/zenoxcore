import { IconArrowRight, IconBriefcase } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/data/brand';
import { cn } from '@/lib/utils';
import type { WorkProjectContent } from '@/lib/work';
import { CaseStudyDialog } from './case-study-dialog';
import { WorkHero } from './hero';
import { FeaturedProject, ProjectsGrid } from './sections';

export default function WorkPage({
	projects = [],
}: {
	projects: WorkProjectContent[];
}) {
	const [active, setActive] = useState<WorkProjectContent | null>(null);
	const [filter, setFilter] = useState('All');

	if (!projects || projects.length === 0) {
		return (
			<>
				<WorkHero projects={[]} />
				<section
					className='container mx-auto px-4 py-20 lg:py-28'
					aria-label='No projects'
				>
					<div className='mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center sm:p-12'>
						<div className='mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground'>
							<IconBriefcase className='size-7' aria-hidden />
						</div>
						<h2 className='mt-5 font-heading text-2xl font-semibold tracking-tight'>
							No projects published yet
						</h2>
						<p className='mt-2.5 text-balance text-sm leading-relaxed text-muted-foreground sm:text-base'>
							We are currently preparing our case studies. In the meantime, feel
							free to reach out to discuss your project needs.
						</p>
						<div className='mt-6 flex flex-wrap items-center justify-center gap-3'>
							<Link
								to={brand.cta.href}
								preload='intent'
								className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}
							>
								{brand.cta.label}
								<IconArrowRight className='size-4' aria-hidden />
							</Link>
						</div>
					</div>
				</section>
			</>
		);
	}

	const featured = projects.find((p) => p.featured) ?? projects[0];
	const rest = featured ? projects.filter((p) => p !== featured) : [];
	const categories = ['All', ...new Set(rest.map((p) => p.category))];
	const shown =
		filter === 'All' ? rest : rest.filter((p) => p.category === filter);

	return (
		<>
			<WorkHero projects={projects} />
			{featured ? (
				<FeaturedProject
					project={featured}
					onOpen={() => setActive(featured)}
				/>
			) : null}
			{rest.length > 0 ? (
				<ProjectsGrid
					projects={shown}
					categories={categories}
					filter={filter}
					onFilterChange={setFilter}
					onOpen={setActive}
				/>
			) : null}
			<CaseStudyDialog project={active} onClose={() => setActive(null)} />
		</>
	);
}
