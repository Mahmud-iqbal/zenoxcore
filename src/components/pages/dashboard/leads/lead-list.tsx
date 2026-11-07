// Admin lead workspace: a server-paginated, server-sorted table over the
// manually maintained `lead` table. Search, status, sort and pagination live in
// the URL so refreshes and shared links keep the same view; each row opens a
// read-only details sheet, while create/edit use dedicated pages.
import {
	IconArrowDown,
	IconArrowsSort,
	IconArrowUp,
	IconEye,
	IconLoader2,
	IconPencil,
	IconPlus,
	IconSearch,
	IconTrash,
	IconUserSearch,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { formatMediumDate } from '@/lib/date';
import {
	defaultLeadSortDirection,
	LEAD_STATUS_LABELS,
	type Lead,
	type LeadList,
	type LeadSort,
	type LeadSortDirection,
	type LeadStatus,
	leadTitle,
} from '@/lib/lead';
import { cn } from '@/lib/utils';
import { deleteLeadFn } from '@/server/leads/functions';
import { LeadDetailsSheet } from './lead-details';
import { statusVariant } from './lead-ui';

export type LeadListFilters = {
	status?: LeadStatus;
	search?: string;
	sortBy: LeadSort;
	sortDir: LeadSortDirection;
	page: number;
};

type Search = {
	status?: LeadStatus;
	search?: string;
	sort?: LeadSort;
	dir?: LeadSortDirection;
	page?: number;
};

const STATUS_TABS: Array<{ label: string; status?: LeadStatus }> = [
	{ label: 'All', status: undefined },
	{ label: 'New', status: 'new' },
	{ label: 'Contacted', status: 'contacted' },
	{ label: 'Qualified', status: 'qualified' },
	{ label: 'Proposal', status: 'proposal' },
	{ label: 'Won', status: 'won' },
	{ label: 'Lost', status: 'lost' },
];

export function LeadListPage({
	leads,
	filters,
}: {
	leads: LeadList;
	filters: LeadListFilters;
}) {
	const navigate = useNavigate();
	const router = useRouter();
	const [searchInput, setSearchInput] = useState(filters.search ?? '');
	const [selected, setSelected] = useState<Lead | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
	const [deleting, setDeleting] = useState(false);

	// Keep the search box in sync when navigation changes the query string.
	useEffect(() => {
		setSearchInput(filters.search ?? '');
	}, [filters.search]);

	function navigateWith(next: Search) {
		void navigate({ to: '/dashboard/leads', search: next });
	}

	function currentSearch(overrides: Partial<Search> = {}): Search {
		const isDefaultSort =
			filters.sortBy === 'createdAt' && filters.sortDir === 'desc';
		return {
			...(filters.status ? { status: filters.status } : {}),
			...(filters.search ? { search: filters.search } : {}),
			...(!isDefaultSort ? { sort: filters.sortBy, dir: filters.sortDir } : {}),
			...(filters.page > 1 ? { page: filters.page } : {}),
			...overrides,
		};
	}

	function toggleSort(sort: LeadSort) {
		const sortDir =
			filters.sortBy === sort
				? filters.sortDir === 'asc'
					? 'desc'
					: 'asc'
				: defaultLeadSortDirection(sort);
		navigateWith({ ...currentSearch({ sort, dir: sortDir }), page: undefined });
	}

	const firstRow = leads.total === 0 ? 0 : (leads.page - 1) * leads.perPage + 1;
	const lastRow = Math.min(leads.page * leads.perPage, leads.total);

	async function onDelete() {
		if (!deleteTarget || deleting) return;
		setDeleting(true);
		try {
			await deleteLeadFn({ data: { id: deleteTarget.id } });
			await router.invalidate();
			if (selected?.id === deleteTarget.id) setSelected(null);
			setDeleteTarget(null);
			toast.success('Lead deleted');
		} catch (err) {
			toast.error(err instanceof Error ? err.message : 'Delete failed');
		} finally {
			setDeleting(false);
		}
	}

	return (
		<div className='space-y-6'>
			<header className='flex flex-wrap items-center justify-between gap-4'>
				<div>
					<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
						Sales
					</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight'>
						Leads
					</h1>
					<p className='text-sm text-muted-foreground'>
						{leads.total.toLocaleString('en-US')} total
					</p>
				</div>
				<Link
					to='/dashboard/leads/new'
					className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
				>
					<IconPlus className='size-4' />
					New lead
				</Link>
			</header>

			<form
				className='flex flex-wrap items-center gap-2'
				onSubmit={(event) => {
					event.preventDefault();
					navigateWith({
						...currentSearch(),
						search: searchInput.trim() || undefined,
						page: undefined,
					});
				}}
			>
				<Input
					value={searchInput}
					onChange={(event) => setSearchInput(event.target.value)}
					placeholder='Search name, email, company, phone or notes…'
					aria-label='Search leads'
					className='max-w-md'
				/>
				<Button type='submit' variant='outline' size='sm' className='gap-1.5'>
					<IconSearch className='size-4' /> Search
				</Button>
				{filters.search ? (
					<Button
						type='button'
						variant='ghost'
						size='sm'
						onClick={() => {
							setSearchInput('');
							navigateWith({
								...currentSearch(),
								search: undefined,
								page: undefined,
							});
						}}
					>
						Clear
					</Button>
				) : null}
			</form>

			<div className='flex flex-wrap items-center gap-2'>
				{STATUS_TABS.map((tab) => {
					const active = (filters.status ?? undefined) === tab.status;
					return (
						<Button
							key={tab.label}
							type='button'
							variant={active ? 'default' : 'ghost'}
							size='sm'
							aria-pressed={active}
							onClick={() =>
								navigateWith({
									...currentSearch(),
									status: tab.status,
									page: undefined,
								})
							}
						>
							{tab.label}
						</Button>
					);
				})}
			</div>

			{leads.items.length === 0 ? (
				<div className='rounded-xl border border-border bg-card p-10 text-center'>
					<div className='mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
						<IconUserSearch className='size-6' />
					</div>
					<h2 className='mt-4 font-heading text-lg font-semibold'>
						No leads found
					</h2>
					<p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
						{filters.search || filters.status
							? 'Try clearing the search or status filter.'
							: 'Leads you add manually will appear here.'}
					</p>
					{filters.search || filters.status ? null : (
						<Link
							to='/dashboard/leads/new'
							className={cn(buttonVariants({ size: 'sm' }), 'mt-4 gap-1.5')}
						>
							<IconPlus className='size-4' />
							Add lead
						</Link>
					)}
				</div>
			) : (
				<>
					<div className='overflow-hidden rounded-xl border border-border bg-card'>
						<Table>
							<TableHeader>
								<TableRow className='bg-muted/30 hover:bg-muted/30'>
									<TableHead>
										<SortHeader
											label='Lead'
											sort='name'
											filters={filters}
											onSort={toggleSort}
										/>
									</TableHead>
									<TableHead className='hidden md:table-cell'>
										<SortHeader
											label='Company'
											sort='companyName'
											filters={filters}
											onSort={toggleSort}
										/>
									</TableHead>
									<TableHead>Contact</TableHead>
									<TableHead className='hidden lg:table-cell'>Source</TableHead>
									<TableHead>
										<SortHeader
											label='Status'
											sort='status'
											filters={filters}
											onSort={toggleSort}
										/>
									</TableHead>
									<TableHead className='hidden lg:table-cell'>
										<SortHeader
											label='Created'
											sort='createdAt'
											filters={filters}
											onSort={toggleSort}
										/>
									</TableHead>
									<TableHead className='w-10'>
										<span>Actions</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{leads.items.map((lead) => {
									const secondaryContact =
										lead.email && (lead.phone ?? lead.whatsapp)
											? (lead.phone ?? lead.whatsapp)
											: null;

									return (
										<TableRow key={lead.id}>
											<TableCell className='max-w-[280px]'>
												<button
													type='button'
													onClick={() => setSelected(lead)}
													className='block max-w-full truncate text-left font-medium hover:text-primary'
												>
													{leadTitle(lead)}
												</button>
												<p className='truncate text-xs text-muted-foreground'>
													{lead.occupation ?? '—'}
												</p>
											</TableCell>
											<TableCell className='hidden max-w-[200px] md:table-cell'>
												<p className='truncate'>{lead.companyName ?? '—'}</p>
											</TableCell>
											<TableCell className='max-w-[240px]'>
												<p className='truncate'>
													{lead.email ?? lead.phone ?? lead.whatsapp ?? '—'}
												</p>
												{secondaryContact ? (
													<p className='truncate text-xs text-muted-foreground'>
														{secondaryContact}
													</p>
												) : null}
											</TableCell>
											<TableCell className='hidden lg:table-cell'>
												<span className='text-xs tracking-wide text-muted-foreground uppercase'>
													{lead.source ?? '—'}
												</span>
											</TableCell>
											<TableCell>
												<Badge
													variant={statusVariant(lead.status)}
													className='h-5 px-1.5 text-[10px]'
												>
													{LEAD_STATUS_LABELS[lead.status]}
												</Badge>
											</TableCell>
											<TableCell className='hidden lg:table-cell'>
												<span className='text-xs text-muted-foreground'>
													{formatMediumDate(lead.createdAt)}
												</span>
											</TableCell>
											<TableCell className='text-right'>
												<div className='flex items-center justify-end gap-1'>
													<Button
														type='button'
														variant='ghost'
														size='icon-sm'
														aria-label={`View ${leadTitle(lead)}`}
														onClick={() => setSelected(lead)}
													>
														<IconEye className='size-4' />
													</Button>
													<Link
														to='/dashboard/leads/$id/edit'
														params={{ id: String(lead.id) }}
														aria-label={`Edit ${leadTitle(lead)}`}
														className={cn(
															buttonVariants({
																variant: 'ghost',
																size: 'icon-sm',
															}),
														)}
													>
														<IconPencil className='size-4' />
													</Link>
													<Button
														type='button'
														variant='ghost'
														size='icon-sm'
														aria-label={`Delete ${leadTitle(lead)}`}
														onClick={() => setDeleteTarget(lead)}
													>
														<IconTrash className='size-4' />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					</div>

					<nav
						aria-label='Lead pages'
						className='flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4'
					>
						<p className='text-xs text-muted-foreground'>
							Showing {firstRow.toLocaleString('en-US')}–
							{lastRow.toLocaleString('en-US')} of{' '}
							{leads.total.toLocaleString('en-US')}
						</p>
						<div className='flex items-center gap-2'>
							<Button
								type='button'
								variant='outline'
								size='sm'
								disabled={filters.page <= 1}
								onClick={() =>
									navigateWith(currentSearch({ page: filters.page - 1 }))
								}
							>
								Previous
							</Button>
							<span className='text-xs text-muted-foreground'>
								Page {filters.page} of {leads.totalPages}
							</span>
							<Button
								type='button'
								variant='outline'
								size='sm'
								disabled={filters.page >= leads.totalPages}
								onClick={() =>
									navigateWith(currentSearch({ page: filters.page + 1 }))
								}
							>
								Next
							</Button>
						</div>
					</nav>
				</>
			)}

			<LeadDetailsSheet lead={selected} onClose={() => setSelected(null)} />

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open && !deleting) setDeleteTarget(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this lead?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `${leadTitle(deleteTarget)} and their notes will be permanently removed. This cannot be undone.`
								: null}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
							disabled={deleting}
							onClick={(event) => {
								event.preventDefault();
								void onDelete();
							}}
						>
							{deleting ? (
								<IconLoader2 className='size-4 animate-spin' />
							) : null}
							{deleting ? 'Deleting…' : 'Delete lead'}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

function SortHeader({
	label,
	sort,
	filters,
	onSort,
}: {
	label: string;
	sort: LeadSort;
	filters: LeadListFilters;
	onSort: (sort: LeadSort) => void;
}) {
	const active = filters.sortBy === sort;
	const Icon = !active
		? IconArrowsSort
		: filters.sortDir === 'asc'
			? IconArrowUp
			: IconArrowDown;

	return (
		<button
			type='button'
			onClick={() => onSort(sort)}
			className={cn(
				'-ml-2 inline-flex items-center gap-1 rounded px-2 py-1 hover:text-primary',
				active && 'text-primary',
			)}
		>
			{label}
			<Icon className={cn('size-3.5', !active && 'opacity-40')} />
		</button>
	);
}
