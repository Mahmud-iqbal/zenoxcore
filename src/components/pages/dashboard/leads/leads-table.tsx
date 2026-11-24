import { IconBrandWhatsapp, IconSearch, IconTrash } from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { type MouseEvent, useEffect, useState } from 'react';
import {
	LEAD_SOURCE_LABELS,
	LEAD_SOURCE_VALUES,
	LEAD_STATUS_LABELS,
	LEAD_STATUS_VALUES,
} from '@/components/pages/dashboard/leads/schemas';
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
	getPageItems,
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from '@/components/ui/pagination';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { deleteLead, setLeadStatus } from '@/server/admin/leads';

type Status = (typeof LEAD_STATUS_VALUES)[number];
type Source = (typeof LEAD_SOURCE_VALUES)[number];

export type AdminLeadRow = {
	id: string;
	name: string | null;
	company: string | null;
	email: string | null;
	phone: string | null;
	whatsapp: string | null;
	status: Status;
	source: Source;
	nextFollowUpAt: string | null;
	tags: string[];
	createdAt: string;
	updatedAt: string;
};

function labelFor(lead: AdminLeadRow): string {
	return (
		lead.company ?? lead.name ?? lead.phone ?? lead.email ?? 'Unnamed lead'
	);
}

function formatDate(value: string) {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(new Date(value));
}

function isOverdue(value: string | null) {
	return value ? new Date(value).getTime() < Date.now() : false;
}

export function LeadsTable({
	leads,
	page,
	total,
	totalPages,
	q,
	status,
	sourceFilter,
	due,
}: {
	leads: AdminLeadRow[];
	page: number;
	total: number;
	totalPages: number;
	q?: string;
	status?: Status;
	sourceFilter?: Source;
	due?: 'overdue' | 'upcoming';
}) {
	const router = useRouter();
	const [busy, setBusy] = useState<string | null>(null);
	const [search, setSearch] = useState(q ?? '');
	const [toDelete, setToDelete] = useState<AdminLeadRow | null>(null);

	useEffect(() => setSearch(q ?? ''), [q]);

	useEffect(() => {
		const timer = setTimeout(() => {
			const next = search.trim();
			if (next === (q ?? '')) return;
			void router.navigate({
				to: '/dashboard/leads',
				search: {
					page: 1,
					q: next || undefined,
					status,
					source: sourceFilter,
					due,
				},
			});
		}, 300);
		return () => clearTimeout(timer);
	}, [search, q, status, sourceFilter, due, router]);

	const pageHref = (target: number) => {
		const params = new URLSearchParams();
		params.set('page', String(target));
		if (q) params.set('q', q);
		if (status) params.set('status', status);
		if (sourceFilter) params.set('source', sourceFilter);
		if (due) params.set('due', due);
		return `?${params.toString()}`;
	};

	const goTo = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
		event.preventDefault();
		void router.navigate({
			to: '/dashboard/leads',
			search: {
				page: target,
				q: q || undefined,
				status,
				source: sourceFilter,
				due,
			},
		});
	};

	const run = async (id: string, action: () => Promise<unknown>) => {
		setBusy(id);
		try {
			await action();
			await router.invalidate();
		} finally {
			setBusy(null);
		}
	};

	const confirmDelete = async () => {
		if (!toDelete) return;
		await run(toDelete.id, () => deleteLead({ data: { id: toDelete.id } }));
		setToDelete(null);
	};

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center gap-3'>
				<div className='relative w-full max-w-sm'>
					<IconSearch
						className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground'
						aria-hidden
					/>
					<Input
						aria-label='Search leads'
						placeholder='Search name, company, email or phone…'
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						className='pl-9'
					/>
				</div>
				<Select
					value={status ?? 'all'}
					onValueChange={(value) =>
						void router.navigate({
							to: '/dashboard/leads',
							search: {
								page: 1,
								q: q || undefined,
								status: LEAD_STATUS_VALUES.includes(value as Status)
									? (value as Status)
									: undefined,
								source: sourceFilter,
								due,
							},
						})
					}
				>
					<SelectTrigger
						size='sm'
						className='w-36'
						aria-label='Filter by status'
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value='all'>All statuses</SelectItem>
						{LEAD_STATUS_VALUES.map((value) => (
							<SelectItem key={value} value={value}>
								{LEAD_STATUS_LABELS[value]}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<Select
					value={sourceFilter ?? 'all'}
					onValueChange={(value) =>
						void router.navigate({
							to: '/dashboard/leads',
							search: {
								page: 1,
								q: q || undefined,
								status,
								source: LEAD_SOURCE_VALUES.includes(value as Source)
									? (value as Source)
									: undefined,
								due,
							},
						})
					}
				>
					<SelectTrigger
						size='sm'
						className='w-36'
						aria-label='Filter by source'
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value='all'>All sources</SelectItem>
						{LEAD_SOURCE_VALUES.map((value) => (
							<SelectItem key={value} value={value}>
								{LEAD_SOURCE_LABELS[value]}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<Select
					value={due ?? 'all'}
					onValueChange={(value) =>
						void router.navigate({
							to: '/dashboard/leads',
							search: {
								page: 1,
								q: q || undefined,
								status,
								source: sourceFilter,
								due:
									value === 'overdue' || value === 'upcoming'
										? value
										: undefined,
							},
						})
					}
				>
					<SelectTrigger
						size='sm'
						className='w-40'
						aria-label='Filter by follow-up'
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value='all'>Any follow-up</SelectItem>
						<SelectItem value='overdue'>Overdue</SelectItem>
						<SelectItem value='upcoming'>Next 7 days</SelectItem>
					</SelectContent>
				</Select>
				<span className='text-sm text-muted-foreground'>
					{total} {total === 1 ? 'lead' : 'leads'}
				</span>
			</div>

			<div className='rounded-lg border border-border bg-card'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Lead</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Source</TableHead>
							<TableHead>Next follow-up</TableHead>
							<TableHead className='text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{leads.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={5}
									className='py-10 text-center text-muted-foreground'
								>
									No leads found.
								</TableCell>
							</TableRow>
						) : (
							leads.map((lead) => {
								const whatsapp = lead.whatsapp || lead.phone;
								const digits = whatsapp?.replace(/[^\d]/g, '') ?? '';
								return (
									<TableRow key={lead.id}>
										<TableCell className='max-w-xs align-top'>
											<div className='font-medium'>{labelFor(lead)}</div>
											{lead.name && lead.company ? (
												<div className='text-xs text-muted-foreground'>
													{lead.name}
												</div>
											) : null}
											<div className='mt-1 flex flex-wrap items-center gap-2'>
												{digits ? (
													<a
														href={`https://wa.me/${digits}`}
														target='_blank'
														rel='noreferrer'
														className='inline-flex items-center gap-1 text-xs text-primary hover:underline'
													>
														<IconBrandWhatsapp
															className='size-3.5'
															aria-hidden
														/>
														WhatsApp
													</a>
												) : null}
												{lead.tags.map((tag) => (
													<Badge
														key={tag}
														variant='outline'
														className='text-[10px]'
													>
														{tag}
													</Badge>
												))}
											</div>
										</TableCell>
										<TableCell className='align-top'>
											<Select
												value={lead.status}
												onValueChange={(value) => {
													if (!LEAD_STATUS_VALUES.includes(value as Status))
														return;
													if (value === lead.status) return;
													void run(lead.id, () =>
														setLeadStatus({
															data: {
																id: lead.id,
																status: value as Status,
															},
														}),
													);
												}}
											>
												<SelectTrigger
													size='sm'
													className='w-32'
													disabled={busy === lead.id}
													aria-label={`Status for ${labelFor(lead)}`}
												>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{LEAD_STATUS_VALUES.map((value) => (
														<SelectItem key={value} value={value}>
															{LEAD_STATUS_LABELS[value]}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											{LEAD_SOURCE_LABELS[lead.source]}
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											{lead.nextFollowUpAt ? (
												<span
													className={
														isOverdue(lead.nextFollowUpAt)
															? 'text-destructive'
															: undefined
													}
												>
													{formatDate(lead.nextFollowUpAt)}
												</span>
											) : (
												'—'
											)}
										</TableCell>
										<TableCell>
											<div className='flex items-center justify-end gap-1'>
												<Link
													to='/dashboard/leads/$id/edit'
													params={{ id: lead.id }}
													className={buttonVariants({
														variant: 'ghost',
														size: 'sm',
													})}
												>
													Edit
												</Link>
												<Button
													type='button'
													variant='ghost'
													size='icon'
													onClick={() => setToDelete(lead)}
													aria-label={`Delete ${labelFor(lead)}`}
												>
													<IconTrash
														className='size-4 text-destructive'
														aria-hidden
													/>
												</Button>
											</div>
										</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</div>

			{totalPages > 1 ? (
				<Pagination>
					<PaginationContent>
						<PaginationItem>
							<PaginationPrevious
								href={pageHref(Math.max(1, page - 1))}
								onClick={goTo(Math.max(1, page - 1))}
								disabled={page <= 1}
							/>
						</PaginationItem>
						{getPageItems(page, totalPages).map((item) =>
							item === 'ellipsis-left' || item === 'ellipsis-right' ? (
								<PaginationItem key={item}>
									<PaginationEllipsis />
								</PaginationItem>
							) : (
								<PaginationItem key={item}>
									<PaginationLink
										href={pageHref(item)}
										onClick={goTo(item)}
										isActive={item === page}
									>
										{item}
									</PaginationLink>
								</PaginationItem>
							),
						)}
						<PaginationItem>
							<PaginationNext
								href={pageHref(Math.min(totalPages, page + 1))}
								onClick={goTo(Math.min(totalPages, page + 1))}
								disabled={page >= totalPages}
							/>
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			) : null}

			<AlertDialog
				open={Boolean(toDelete)}
				onOpenChange={(open) => {
					if (!open) setToDelete(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this lead?</AlertDialogTitle>
						<AlertDialogDescription>
							{toDelete
								? `“${labelFor(toDelete)}” and its follow-up history will be removed. This cannot be undone.`
								: ''}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={() => void confirmDelete()}>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
