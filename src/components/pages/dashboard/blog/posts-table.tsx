import { IconEye, IconSearch, IconStar, IconTrash } from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { type MouseEvent, useEffect, useState } from 'react';
import {
	POST_CATEGORY_LABELS,
	type PostCategory,
} from '@/components/pages/blog/types';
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
import {
	deletePost,
	setPostFeatured,
	setPostStatus,
} from '@/server/admin/posts';

export type AdminPostRow = {
	id: string;
	title: string;
	slug: string;
	category: PostCategory;
	status: 'draft' | 'published';
	featured: boolean;
	publishedAt: string | null;
	updatedAt: string;
	readingMinutes: number;
	views: number;
};

type Status = 'draft' | 'published';

export function PostsTable({
	posts,
	page,
	perPage,
	total,
	totalPages,
	q,
	status,
}: {
	posts: AdminPostRow[];
	page: number;
	perPage: number;
	total: number;
	totalPages: number;
	q?: string;
	status?: Status;
}) {
	const router = useRouter();
	const [busy, setBusy] = useState<string | null>(null);
	const [search, setSearch] = useState(q ?? '');
	const hasFilters = Boolean(q || status);

	useEffect(() => {
		setSearch(q ?? '');
	}, [q]);

	// Debounce typing so we do not refetch on every keystroke.
	useEffect(() => {
		const timer = setTimeout(() => {
			const next = search.trim();
			if (next === (q ?? '')) return;
			void router.navigate({
				to: '/dashboard/blog',
				search: { page: 1, q: next || undefined, status },
			});
		}, 300);
		return () => clearTimeout(timer);
	}, [search, q, status, router]);

	const goTo = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
		event.preventDefault();
		void router.navigate({
			to: '/dashboard/blog',
			search: { page: target, q: q || undefined, status },
		});
	};

	// Raw hrefs must keep the active filters for new-tab/copy-link/crawlers.
	const pageHref = (target: number) => {
		const params = new URLSearchParams();
		params.set('page', String(target));
		if (q) params.set('q', q);
		if (status) params.set('status', status);
		return `?${params.toString()}`;
	};

	const clearFilters = () => {
		setSearch('');
		void router.navigate({ to: '/dashboard/blog', search: {} });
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

	const changeStatus = (post: AdminPostRow, value: string | null) => {
		if (value !== 'draft' && value !== 'published') return;
		if (value === post.status) return;
		void run(post.id, () =>
			setPostStatus({ data: { id: post.id, status: value as Status } }),
		);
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
						aria-label='Search posts'
						placeholder='Search title or slug…'
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						className='pl-9'
					/>
				</div>
				<Select
					value={status ?? 'all'}
					onValueChange={(value) =>
						router.navigate({
							to: '/dashboard/blog',
							search: {
								page: 1,
								q: q || undefined,
								status:
									value === 'draft' || value === 'published'
										? value
										: undefined,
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
						<SelectItem value='draft'>Draft</SelectItem>
						<SelectItem value='published'>Published</SelectItem>
					</SelectContent>
				</Select>
				<span className='text-sm text-muted-foreground'>
					{total} {total === 1 ? 'post' : 'posts'}
				</span>
				{hasFilters ? (
					<Button
						type='button'
						variant='ghost'
						size='sm'
						onClick={clearFilters}
					>
						Clear filters
					</Button>
				) : null}
			</div>

			{posts.length === 0 ? (
				<div className='rounded-xl border border-dashed border-border bg-muted/25 px-6 py-16 text-center'>
					<p className='font-medium'>
						{hasFilters ? 'No posts match your filters' : 'No posts yet'}
					</p>
					<p className='mt-1 text-sm text-muted-foreground'>
						{hasFilters
							? 'Try a different search or status.'
							: 'Create your first article to start publishing.'}
					</p>
					{hasFilters ? (
						<Button
							type='button'
							variant='outline'
							size='sm'
							className='mt-4'
							onClick={clearFilters}
						>
							Clear filters
						</Button>
					) : null}
				</div>
			) : (
				<>
					<div className='overflow-hidden rounded-xl border border-border bg-card'>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Title</TableHead>
									<TableHead>Category</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Views</TableHead>
									<TableHead>Updated</TableHead>
									<TableHead className='text-right'>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{posts.map((post) => (
									<TableRow key={post.id}>
										<TableCell>
											<div className='font-medium'>{post.title}</div>
											<div className='font-mono text-xs text-muted-foreground'>
												/{post.slug}
											</div>
										</TableCell>
										<TableCell className='text-sm text-muted-foreground'>
											{POST_CATEGORY_LABELS[post.category]}
										</TableCell>
										<TableCell>
											<Select
												value={post.status}
												onValueChange={(value) => changeStatus(post, value)}
											>
												<SelectTrigger
													size='sm'
													className='w-28'
													disabled={busy === post.id}
													aria-label={`Status for ${post.title}`}
												>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value='draft'>Draft</SelectItem>
													<SelectItem value='published'>Published</SelectItem>
												</SelectContent>
											</Select>
										</TableCell>
										<TableCell>
											<span className='inline-flex items-center gap-1.5 text-sm text-muted-foreground'>
												<IconEye className='size-3.5' aria-hidden />
												{post.views}
											</span>
										</TableCell>
										<TableCell className='text-sm text-muted-foreground'>
											{new Date(post.updatedAt).toLocaleDateString('en-GB')}
										</TableCell>
										<TableCell>
											<div className='flex justify-end gap-1'>
												<Button
													type='button'
													variant='ghost'
													size='icon'
													title={post.featured ? 'Unfeature' : 'Feature'}
													disabled={busy === post.id}
													onClick={() =>
														run(post.id, () =>
															setPostFeatured({
																data: {
																	id: post.id,
																	featured: !post.featured,
																},
															}),
														)
													}
												>
													<IconStar
														className={`size-4 ${post.featured ? 'fill-primary text-primary' : ''}`}
														aria-hidden
													/>
												</Button>
												<Link
													to='/dashboard/blog/$id/edit'
													params={{ id: post.id }}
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
													title='Delete'
													disabled={busy === post.id}
													onClick={() => {
														if (window.confirm(`Delete “${post.title}”?`)) {
															void run(post.id, () =>
																deletePost({ data: { id: post.id } }),
															);
														}
													}}
												>
													<IconTrash
														className='size-4 text-destructive'
														aria-hidden
													/>
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>

					{totalPages > 1 ? (
						<div className='space-y-2'>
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
							<p className='text-center text-xs text-muted-foreground'>
								Showing {(page - 1) * perPage + 1}–
								{Math.min(total, page * perPage)} of {total} posts
							</p>
						</div>
					) : null}
				</>
			)}
		</div>
	);
}
