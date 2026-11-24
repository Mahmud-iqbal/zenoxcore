import { createFileRoute, Link } from '@tanstack/react-router';
import { ProjectsTable } from '@/components/pages/dashboard/projects/projects-table';
import { buttonVariants } from '@/components/ui/button';
import { getAdminProjectsPage } from '@/server/admin/projects';

type ProjectsSearch = {
	page?: number;
	q?: string;
	status?: 'draft' | 'published';
};

export const Route = createFileRoute('/dashboard/projects/')({
	validateSearch: (search: Record<string, unknown>): ProjectsSearch => {
		const page = Number(search.page);
		const q = String(search.q ?? '')
			.trim()
			.slice(0, 100);
		const status = String(search.status ?? '');
		return {
			page:
				Number.isFinite(page) && page > 0
					? Math.min(Math.floor(page), 1000)
					: undefined,
			q: q || undefined,
			status: status === 'draft' || status === 'published' ? status : undefined,
		};
	},
	loaderDeps: ({ search }) => ({
		page: search.page ?? 1,
		q: search.q,
		status: search.status,
	}),
	loader: ({ deps }) =>
		getAdminProjectsPage({
			data: { page: deps.page, q: deps.q, status: deps.status },
		}),
	component: ProjectsPage,
});

function ProjectsPage() {
	const { items, page, total, totalPages } = Route.useLoaderData();
	const { q, status } = Route.useSearch();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Projects</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							Manage the case studies shown on the work page.
						</p>
					</div>
					<Link to='/dashboard/projects/new' className={buttonVariants()}>
						New project
					</Link>
				</div>
				<div className='mt-8'>
					<ProjectsTable
						projects={items}
						page={page}
						total={total}
						totalPages={totalPages}
						q={q}
						status={status}
					/>
				</div>
			</div>
		</main>
	);
}
