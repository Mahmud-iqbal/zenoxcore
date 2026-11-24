import { createFileRoute, Link } from '@tanstack/react-router';
import { LeadsTable } from '@/components/pages/dashboard/leads/leads-table';
import {
	LEAD_SOURCE_VALUES,
	LEAD_STATUS_VALUES,
	type LeadFormValues,
} from '@/components/pages/dashboard/leads/schemas';
import { buttonVariants } from '@/components/ui/button';
import { getAdminLeadsPage } from '@/server/admin/leads';

type LeadsSearch = {
	page?: number;
	q?: string;
	status?: LeadFormValues['status'];
	source?: LeadFormValues['source'];
	due?: 'overdue' | 'upcoming';
};

export const Route = createFileRoute('/dashboard/leads/')({
	validateSearch: (search: Record<string, unknown>): LeadsSearch => {
		const page = Number(search.page);
		const q = String(search.q ?? '')
			.trim()
			.slice(0, 100);
		const status = String(search.status ?? '');
		const source = String(search.source ?? '');
		const due = String(search.due ?? '');
		return {
			page:
				Number.isFinite(page) && page > 0
					? Math.min(Math.floor(page), 1000)
					: undefined,
			q: q || undefined,
			status: LEAD_STATUS_VALUES.includes(
				status as (typeof LEAD_STATUS_VALUES)[number],
			)
				? (status as LeadsSearch['status'])
				: undefined,
			source: LEAD_SOURCE_VALUES.includes(
				source as (typeof LEAD_SOURCE_VALUES)[number],
			)
				? (source as LeadsSearch['source'])
				: undefined,
			due: due === 'overdue' || due === 'upcoming' ? due : undefined,
		};
	},
	loaderDeps: ({ search }) => ({
		page: search.page ?? 1,
		q: search.q,
		status: search.status,
		source: search.source,
		due: search.due,
	}),
	loader: ({ deps }) =>
		getAdminLeadsPage({
			data: {
				page: deps.page,
				q: deps.q,
				status: deps.status,
				source: deps.source,
				due: deps.due,
			},
		}),
	component: LeadsPage,
});

function LeadsPage() {
	const { items, page, total, totalPages } = Route.useLoaderData();
	const { q, status, source, due } = Route.useSearch();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Leads</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							Your private lead list — added and managed here, never from the
							website.
						</p>
					</div>
					<Link to='/dashboard/leads/new' className={buttonVariants()}>
						New lead
					</Link>
				</div>
				<div className='mt-8'>
					<LeadsTable
						leads={items}
						page={page}
						total={total}
						totalPages={totalPages}
						q={q}
						status={status}
						sourceFilter={source}
						due={due}
					/>
				</div>
			</div>
		</main>
	);
}
