import { createFileRoute } from '@tanstack/react-router';
import type { LeadListFilters } from '@/components/pages/dashboard/leads/lead-list';
import { LeadListPage } from '@/components/pages/dashboard/leads/lead-list';
import {
	defaultLeadSortDirection,
	type LeadSort,
	type LeadSortDirection,
	parseLeadSort,
	parseLeadSortDirection,
	parseLeadStatus,
} from '@/lib/lead';
import { SITE_NAME, seo } from '@/lib/seo';
import { listLeadsFn } from '@/server/leads/functions';

type LeadListSearch = {
	status?: NonNullable<LeadListFilters['status']>;
	search?: string;
	sort?: LeadSort;
	dir?: LeadSortDirection;
	page?: number;
};

export const Route = createFileRoute('/dashboard/leads/')({
	validateSearch: (search: Record<string, unknown>): LeadListSearch => {
		const result: LeadListSearch = {};
		const status = parseLeadStatus(search.status);
		if (status) result.status = status;

		const term =
			typeof search.search === 'string'
				? search.search.trim().slice(0, 100)
				: '';
		if (term) result.search = term;

		const page = Number.parseInt(String(search.page ?? ''), 10);
		if (Number.isInteger(page) && page > 1) result.page = page;

		const sortBy = parseLeadSort(search.sort) ?? 'createdAt';
		const sortDir =
			parseLeadSortDirection(search.dir) ?? defaultLeadSortDirection(sortBy);
		if (sortBy !== 'createdAt') result.sort = sortBy;
		if (sortDir !== defaultLeadSortDirection(sortBy)) result.dir = sortDir;

		return result;
	},
	loader: async ({ location }) => {
		const search = location.search as LeadListSearch;
		const sortBy = search.sort ?? 'createdAt';
		const sortDir = search.dir ?? defaultLeadSortDirection(sortBy);
		const leads = await listLeadsFn({
			data: {
				status: search.status,
				search: search.search,
				sortBy,
				sortDir,
				page: search.page,
			},
		});

		const filters: LeadListFilters = {
			status: search.status,
			search: search.search,
			sortBy,
			sortDir,
			page: search.page ?? 1,
		};

		return { leads, filters };
	},
	head: () =>
		seo({
			title: `Leads | Dashboard | ${SITE_NAME}`,
			description: 'Manage the manually maintained sales pipeline.',
			path: '/dashboard/leads',
			noindex: true,
		}),
	component: LeadListRoute,
});

function LeadListRoute() {
	const { leads, filters } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<LeadListPage leads={leads} filters={filters} />
		</div>
	);
}
