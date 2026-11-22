import { IconInbox } from '@tabler/icons-react';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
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
import { budgetOptions, serviceOptions } from '@/data/contact';
import { getEnquiriesPage, setEnquiryStatus } from '@/server/contact';

export const Route = createFileRoute('/dashboard/enquiries')({
	validateSearch: (search: Record<string, unknown>) => {
		const page = Number(search.page);
		return {
			page:
				Number.isInteger(page) && page > 0 ? Math.min(page, 500) : undefined,
		};
	},
	loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
	loader: ({ deps }) => getEnquiriesPage({ data: { page: deps.page } }),
	component: EnquiriesPage,
});

const STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'] as const;

const labelFor = (
	options: { value: string; label: string }[],
	value: string | null,
) => options.find((option) => option.value === value)?.label ?? value ?? '—';

function formatDate(value: Date | string) {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(new Date(value));
}

function StatusSelect({ id, status }: { id: string; status: string }) {
	const router = useRouter();
	const [value, setValue] = useState(status);
	const [saving, setSaving] = useState(false);

	const onChange = async (next: string | null) => {
		if (!next) return;
		setValue(next);
		setSaving(true);
		try {
			await setEnquiryStatus({
				data: { id, status: next as (typeof STATUSES)[number] },
			});
			await router.invalidate();
		} catch {
			setValue(status);
		} finally {
			setSaving(false);
		}
	};

	return (
		<Select value={value} onValueChange={onChange} disabled={saving}>
			<SelectTrigger className='h-8 w-32' aria-label='Enquiry status'>
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				{STATUSES.map((option) => (
					<SelectItem key={option} value={option}>
						{option[0]?.toUpperCase()}
						{option.slice(1)}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}

function EnquiriesPage() {
	const { items: enquiries, total, page, totalPages } = Route.useLoaderData();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Enquiries</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							Messages sent through the contact form. Newsletter subscribers are
							listed separately.
						</p>
					</div>
					<Badge variant='outline' className='shrink-0'>
						{total} total
					</Badge>
				</div>

				<div className='mt-8 overflow-hidden rounded-xl border border-border bg-card'>
					{enquiries.length === 0 ? (
						<div className='flex flex-col items-center justify-center px-6 py-16 text-center'>
							<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
								<IconInbox className='size-5' aria-hidden />
							</span>
							<p className='mt-4 font-medium'>No enquiries yet</p>
							<p className='mt-1 text-sm text-muted-foreground'>
								Messages from the contact form will appear here.
							</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>From</TableHead>
									<TableHead>Service / budget</TableHead>
									<TableHead>Received</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{enquiries.map((enquiry) => (
									<TableRow key={enquiry.id}>
										<TableCell className='max-w-xs align-top'>
											<div className='font-medium'>{enquiry.name}</div>
											<div className='text-xs text-muted-foreground'>
												{enquiry.email}
											</div>
											<div
												className='mt-2 line-clamp-2 text-xs text-muted-foreground'
												title={enquiry.message}
											>
												{enquiry.message}
											</div>
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											<div>{labelFor(serviceOptions, enquiry.service)}</div>
											<div>{labelFor(budgetOptions, enquiry.budget)}</div>
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											{formatDate(enquiry.createdAt)}
										</TableCell>
										<TableCell className='align-top'>
											<StatusSelect id={enquiry.id} status={enquiry.status} />
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</div>

				{totalPages > 1 ? (
					<Pagination className='mt-6'>
						<PaginationContent>
							<PaginationItem>
								<PaginationPrevious
									href={`/dashboard/enquiries?page=${Math.max(1, page - 1)}`}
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
											href={`/dashboard/enquiries?page=${item}`}
											isActive={item === page}
										>
											{item}
										</PaginationLink>
									</PaginationItem>
								),
							)}
							<PaginationItem>
								<PaginationNext
									href={`/dashboard/enquiries?page=${Math.min(totalPages, page + 1)}`}
									disabled={page >= totalPages}
								/>
							</PaginationItem>
						</PaginationContent>
					</Pagination>
				) : null}
			</div>
		</main>
	);
}
