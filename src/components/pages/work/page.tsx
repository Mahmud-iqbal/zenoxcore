import { useState } from 'react';
import type { WorkProjectContent } from '@/lib/work';
import { CaseStudyDialog } from './case-study-dialog';
import { WorkHero } from './hero';
import { FeaturedProject, ProjectsGrid } from './sections';

export default function WorkPage({
	projects,
}: {
	projects: WorkProjectContent[];
}) {
	const [active, setActive] = useState<WorkProjectContent | null>(null);
	const [filter, setFilter] = useState('All');

	const [featured, ...rest] = projects;
	const categories = ['All', ...new Set(rest.map((p) => p.category))];
	const shown =
		filter === 'All' ? rest : rest.filter((p) => p.category === filter);

	return (
		<>
			<WorkHero projects={projects} />
			<FeaturedProject project={featured} onOpen={() => setActive(featured)} />
			<ProjectsGrid
				projects={shown}
				categories={categories}
				filter={filter}
				onFilterChange={setFilter}
				onOpen={setActive}
			/>
			<CaseStudyDialog project={active} onClose={() => setActive(null)} />
		</>
	);
}
