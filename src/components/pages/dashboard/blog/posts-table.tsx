import { IconEye, IconStar, IconTrash } from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { type MouseEvent, useState } from 'react';
import {
	POST_CATEGORY_LABELS,
	type PostCategory,
} from '@/components/pages/blog/types';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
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

/** Page numbers with ellipses so long lists never render dozens of links. */
function pageItems(
	current: number,
	total: number,
): (number | 'ellipsis-left' | 'ellipsis-right')[] {
	if (total <= 7) {
		return Array.from({ length: total }, (_, index) => index + 1);
	}
	if (current <= 4) {
		return [1, 2, 3, 4, 5, 'ellipsis-left', total];
	}
	if (current >= total - 3) {
		return [
			1,
			'ellipsis-left',
			total - 4,
			total - 3,
			total - 2,
			total - 1,
			total,
		];
	}
	return [
		1,
		'ellipsis-left',
		current - 1,
		current,
		current + 1,
		'ellipsis-right',
		total,
	];
}

export function PostsTable({
	posts,
	page,
	perPage,
	total,
	totalPages,
}: {
	posts: AdminPostRow[];
	page: number;
	perPage: number;
	total: number;
	totalPages: number;
}) {
	const router = useRouter();
	const [busy, setBusy] = useState<string | null>(null);

	const goTo = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
		event.preventDefault();
		void router.navigate({
			to: '/dashboard/blog',
			search: { page: target },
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

	if (posts.length === 0) {
		return (
			<div className='rounded-xl border border-dashed border-border bg-muted/25 px-6 py-16 text-center'>
				<p className='font-medium'>No posts yet</p>
				<p className='mt-1 text-sm text-muted-foreground'>
					Create your first article to start publishing.
				</p>
			</div>
		);
	}

	return (
		<div className='space-y-4'>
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
									<button
										type='button'
										disabled={busy === post.id}
										onClick={() =>
											run(post.id, () =>
												setPostStatus({
													data: {
														id: post.id,
														status:
															post.status === 'published'
																? 'draft'
																: 'published',
													},
												}),
											)
										}
									>
										<Badge
											variant={
												post.status === 'published' ? 'default' : 'secondary'
											}
										>
											{post.status === 'published' ? 'Published' : 'Draft'}
										</Badge>
									</button>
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
														data: { id: post.id, featured: !post.featured },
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
									href={`?page=${Math.max(1, page - 1)}`}
									onClick={goTo(Math.max(1, page - 1))}
									disabled={page <= 1}
								/>
							</PaginationItem>
							{pageItems(page, totalPages).map((item) =>
								item === 'ellipsis-left' || item === 'ellipsis-right' ? (
									<PaginationItem key={item}>
										<PaginationEllipsis />
									</PaginationItem>
								) : (
									<PaginationItem key={item}>
										<PaginationLink
											href={`?page=${item}`}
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
									href={`?page=${Math.min(totalPages, page + 1)}`}
									onClick={goTo(Math.min(totalPages, page + 1))}
									disabled={page >= totalPages}
								/>
							</PaginationItem>
						</PaginationContent>
					</Pagination>
					<p className='text-center text-xs text-muted-foreground'>
						Showing {(page - 1) * perPage + 1}–{Math.min(total, page * perPage)}{' '}
						of {total} posts
					</p>
				</div>
			) : null}
		</div>
	);
}
