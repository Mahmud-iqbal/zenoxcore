import { IconEye, IconStar, IconTrash } from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import {
	POST_CATEGORY_LABELS,
	type PostCategory,
} from '@/components/pages/blog/types';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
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

export function PostsTable({ posts }: { posts: AdminPostRow[] }) {
	const router = useRouter();
	const [busy, setBusy] = useState<string | null>(null);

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
														post.status === 'published' ? 'draft' : 'published',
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
										className={buttonVariants({ variant: 'ghost', size: 'sm' })}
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
	);
}
