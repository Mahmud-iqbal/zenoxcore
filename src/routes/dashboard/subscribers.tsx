import { IconMail } from '@tabler/icons-react';
import { createFileRoute } from '@tanstack/react-router';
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
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { getSubscribersPage } from '@/server/newsletter';

export const Route = createFileRoute('/dashboard/subscribers')({
	validateSearch: (search: Record<string, unknown>) => {
		const page = Number(search.page);
		return {
			page:
				Number.isInteger(page) && page > 0 ? Math.min(page, 500) : undefined,
		};
	},
	loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
	loader: ({ deps }) => getSubscribersPage({ data: { page: deps.page } }),
	component: SubscribersPage,
});

function formatDate(value: Date | string) {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(new Date(value));
}

function SubscribersPage() {
	const { items: subscribers, total, page, totalPages } = Route.useLoaderData();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-5xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Subscribers</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							People who joined from the newsletter form — not leads or contact
							enquiries.
						</p>
					</div>
					<Badge variant='outline' className='shrink-0'>
						{total} total
					</Badge>
				</div>

				<div className='mt-8 overflow-hidden rounded-xl border border-border bg-card'>
					{subscribers.length === 0 ? (
						<div className='flex flex-col items-center justify-center px-6 py-16 text-center'>
							<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
								<IconMail className='size-5' aria-hidden />
							</span>
							<p className='mt-4 font-medium'>No subscribers yet</p>
							<p className='mt-1 text-sm text-muted-foreground'>
								Sign-ups from the homepage newsletter will appear here.
							</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Email</TableHead>
									<TableHead>Subscribed</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{subscribers.map((subscriber) => (
									<TableRow key={subscriber.id}>
										<TableCell className='font-medium'>
											{subscriber.email}
										</TableCell>
										<TableCell className='text-muted-foreground'>
											{formatDate(subscriber.createdAt)}
										</TableCell>
										<TableCell>
											<Badge
												variant={
													subscriber.unsubscribedAt
														? 'secondary'
														: subscriber.verifiedAt
															? 'default'
															: 'outline'
												}
											>
												{subscriber.unsubscribedAt
													? 'Unsubscribed'
													: subscriber.verifiedAt
														? 'Active'
														: 'Pending'}
											</Badge>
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
									href={`/dashboard/subscribers?page=${Math.max(1, page - 1)}`}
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
											href={`/dashboard/subscribers?page=${item}`}
											isActive={item === page}
										>
											{item}
										</PaginationLink>
									</PaginationItem>
								),
							)}
							<PaginationItem>
								<PaginationNext
									href={`/dashboard/subscribers?page=${Math.min(totalPages, page + 1)}`}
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
