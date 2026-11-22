import { IconMessage, IconTrash } from '@tabler/icons-react';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
	deleteComment,
	getCommentsPage,
	setCommentStatus,
} from '@/server/comments';

const STATUSES = ['pending', 'approved', 'rejected'] as const;

type CommentStatus = (typeof STATUSES)[number];

export const Route = createFileRoute('/dashboard/comments')({
	validateSearch: (search: Record<string, unknown>) => {
		const page = Number(search.page);
		const status = String(search.status ?? '');
		return {
			page:
				Number.isInteger(page) && page > 0 ? Math.min(page, 500) : undefined,
			status: STATUSES.includes(status as CommentStatus)
				? (status as CommentStatus)
				: undefined,
			q: typeof search.q === 'string' ? search.q.slice(0, 100) : undefined,
		};
	},
	loaderDeps: ({ search }) => ({
		page: search.page ?? 1,
		status: search.status,
		q: search.q,
	}),
	loader: ({ deps }) => getCommentsPage({ data: deps }),
	component: CommentsPage,
});

function formatDate(value: string) {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(new Date(value));
}

function StatusSelect({ id, status }: { id: string; status: CommentStatus }) {
	const router = useRouter();
	const [value, setValue] = useState<CommentStatus>(status);
	const [saving, setSaving] = useState(false);

	const onChange = async (next: string | null) => {
		if (!next) return;
		const nextStatus = next as CommentStatus;
		setValue(nextStatus);
		setSaving(true);
		try {
			await setCommentStatus({ data: { id, status: nextStatus } });
			await router.invalidate();
		} catch {
			setValue(status);
		} finally {
			setSaving(false);
		}
	};

	return (
		<Select value={value} onValueChange={onChange} disabled={saving}>
			<SelectTrigger className='h-8 w-32' aria-label='Comment status'>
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

function DeleteButton({ id }: { id: string }) {
	const router = useRouter();
	const [saving, setSaving] = useState(false);

	const remove = async () => {
		if (!window.confirm('Delete this comment permanently?')) return;
		setSaving(true);
		try {
			await deleteComment({ data: { id } });
			await router.invalidate();
		} finally {
			setSaving(false);
		}
	};

	return (
		<Button
			type='button'
			variant='ghost'
			size='icon'
			onClick={remove}
			disabled={saving}
			aria-label='Delete comment'
		>
			<IconTrash className='size-4 text-muted-foreground' aria-hidden />
		</Button>
	);
}

function CommentsPage() {
	const { items, total, page, totalPages } = Route.useLoaderData();
	const search = Route.useSearch();

	const hrefFor = (nextPage: number) => {
		const params = new URLSearchParams();
		params.set('page', String(nextPage));
		if (search.status) params.set('status', search.status);
		if (search.q) params.set('q', search.q);
		return `/dashboard/comments?${params.toString()}`;
	};

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Comments</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							Guest comments waiting for review and already published replies.
						</p>
					</div>
					<Badge variant='outline' className='shrink-0'>
						{total} total
					</Badge>
				</div>

				<div className='mt-8 overflow-hidden rounded-xl border border-border bg-card'>
					{items.length === 0 ? (
						<div className='flex flex-col items-center justify-center px-6 py-16 text-center'>
							<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
								<IconMessage className='size-5' aria-hidden />
							</span>
							<p className='mt-4 font-medium'>No comments found</p>
							<p className='mt-1 text-sm text-muted-foreground'>
								New guest comments will appear here for approval.
							</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Comment</TableHead>
									<TableHead>Article</TableHead>
									<TableHead>Received</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>
										<span className='sr-only'>Actions</span>
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{items.map((comment) => (
									<TableRow key={comment.id}>
										<TableCell className='max-w-md align-top'>
											<div className='font-medium'>{comment.authorName}</div>
											<div className='text-xs text-muted-foreground'>
												{comment.authorEmail}
											</div>
											<div className='mt-2 whitespace-pre-line text-sm'>
												{comment.body}
											</div>
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											<a
												href={`/blog/${comment.post.slug}`}
												target='_blank'
												rel='noreferrer'
												className='hover:text-primary hover:underline'
											>
												{comment.post.title}
											</a>
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											{formatDate(comment.createdAt)}
										</TableCell>
										<TableCell className='align-top'>
											<StatusSelect id={comment.id} status={comment.status} />
										</TableCell>
										<TableCell className='align-top'>
											<DeleteButton id={comment.id} />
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
									href={hrefFor(Math.max(1, page - 1))}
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
											href={hrefFor(item)}
											isActive={item === page}
										>
											{item}
										</PaginationLink>
									</PaginationItem>
								),
							)}
							<PaginationItem>
								<PaginationNext
									href={hrefFor(Math.min(totalPages, page + 1))}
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
