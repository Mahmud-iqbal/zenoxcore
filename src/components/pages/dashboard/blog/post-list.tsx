// Admin blog index: filterable post list with quick status actions, bulk
// selection and a delete confirmation. Data comes from the route loader;
// every mutation invalidates the router so the list reflects the database.
import {
	IconArchive,
	IconDots,
	IconEye,
	IconPencil,
	IconPlus,
	IconSearch,
	IconTrash,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import {
	BLOG_STATUS_LABELS,
	type BlogCategory,
	type BlogPostSummary,
	type BlogStatus,
	type Paginated,
} from '@/lib/blog';
import { formatMediumDate } from '@/lib/date';
import { cn } from '@/lib/utils';
import {
	bulkDeletePostsFn,
	bulkSetPostStatusFn,
	deletePostFn,
	setPostStatusFn,
} from '@/server/blog/functions';

export type BlogListFilters = {
	status?: BlogStatus;
	search?: string;
	category?: number;
	page: number;
	sortByViews: boolean;
};

type Search = {
	status?: BlogStatus;
	search?: string;
	category?: number;
	page?: number;
	sort?: 'views';
};

const STATUS_TABS: Array<{ label: string; status?: BlogStatus }> = [
	{ label: 'All', status: undefined },
	{ label: 'Published', status: 'published' },
	{ label: 'Drafts', status: 'draft' },
	{ label: 'Archived', status: 'archived' },
];

type DeleteTarget =
	| { kind: 'single'; post: BlogPostSummary }
	| { kind: 'bulk' }
	| null;

export function PostListPage({
	posts,
	categories,
	filters,
}: {
	posts: Paginated<BlogPostSummary>;
	categories: BlogCategory[];
	filters: BlogListFilters;
}) {
	const navigate = useNavigate();
	const router = useRouter();
	const [searchInput, setSearchInput] = useState(filters.search ?? '');
	const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

	// Keep the search box in sync when navigation changes the query string.
	useEffect(() => {
		setSearchInput(filters.search ?? '');
	}, [filters.search]);

	const allIds = useMemo(() => posts.items.map((post) => post.id), [posts]);
	const allSelected =
		allIds.length > 0 && allIds.every((id) => selectedIds.has(id));

	function navigateWith(next: Search) {
		setSelectedIds(new Set());
		void navigate({ to: '/dashboard/blog', search: next });
	}

	function currentSearch(overrides: Partial<Search> = {}): Search {
		return {
			...(filters.status ? { status: filters.status } : {}),
			...(filters.search ? { search: filters.search } : {}),
			...(filters.category ? { category: filters.category } : {}),
			...(filters.page > 1 ? { page: filters.page } : {}),
			...(filters.sortByViews ? { sort: 'views' } : {}),
			...overrides,
		};
	}

	function toggleSelectAll() {
		setSelectedIds(allSelected ? new Set() : new Set(allIds));
	}

	function toggleSelect(id: number) {
		setSelectedIds((current) => {
			const next = new Set(current);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	async function runMutation(action: () => Promise<unknown>) {
		setBusy(true);
		setError(null);
		try {
			await action();
			setSelectedIds(new Set());
			await router.invalidate();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Action failed');
		} finally {
			setBusy(false);
		}
	}

	function setStatus(post: BlogPostSummary, status: BlogStatus) {
		void runMutation(() => setPostStatusFn({ data: { id: post.id, status } }));
	}

	async function onDelete() {
		if (!deleteTarget) return;
		const target = deleteTarget;
		setDeleteTarget(null);
		await runMutation(async () => {
			if (target.kind === 'bulk') {
				await bulkDeletePostsFn({
					data: { ids: [...selectedIds] },
				});
			} else {
				await deletePostFn({ data: { id: target.post.id } });
			}
		});
	}

	return (
		<div className='space-y-6'>
			<header className='flex flex-wrap items-center justify-between gap-4'>
				<div>
					<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
						Staff tools
					</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight'>
						Blog posts
					</h1>
					<p className='text-sm text-muted-foreground'>{posts.total} total</p>
				</div>
				<Link
					to='/dashboard/blog/new'
					className={cn(buttonVariants(), 'gap-1.5')}
				>
					<IconPlus className='size-4' /> New post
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
					placeholder='Search title, slug or excerpt…'
					aria-label='Search posts'
					className='max-w-sm'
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

				{categories.length > 0 ? (
					<NativeSelect
						className='w-44'
						value={filters.category ? String(filters.category) : ''}
						aria-label='Filter by category'
						onChange={(event) => {
							const parsed = Number.parseInt(event.target.value, 10);
							navigateWith({
								...currentSearch(),
								category:
									Number.isInteger(parsed) && parsed > 0 ? parsed : undefined,
								page: undefined,
							});
						}}
					>
						<NativeSelectOption value=''>All categories</NativeSelectOption>
						{categories.map((category) => (
							<NativeSelectOption key={category.id} value={category.id}>
								{category.name}
							</NativeSelectOption>
						))}
					</NativeSelect>
				) : null}

				<span className='flex-1' />

				<Button
					type='button'
					variant={filters.sortByViews ? 'default' : 'outline'}
					size='sm'
					aria-pressed={filters.sortByViews}
					onClick={() =>
						navigateWith({
							...currentSearch(),
							sort: filters.sortByViews ? undefined : 'views',
							page: undefined,
						})
					}
				>
					Top viewed
				</Button>
				<Link
					to='/dashboard/blog/categories'
					className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
				>
					Categories
				</Link>
			</div>

			{error ? (
				<p
					role='alert'
					className='rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'
				>
					{error}
				</p>
			) : null}

			{selectedIds.size > 0 ? (
				<div className='flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2'>
					<span className='text-sm font-medium'>
						{selectedIds.size} selected
					</span>
					<Button
						type='button'
						variant='outline'
						size='sm'
						disabled={busy}
						onClick={() =>
							void runMutation(() =>
								bulkSetPostStatusFn({
									data: { ids: [...selectedIds], status: 'published' },
								}),
							)
						}
					>
						Publish
					</Button>
					<Button
						type='button'
						variant='outline'
						size='sm'
						disabled={busy}
						onClick={() =>
							void runMutation(() =>
								bulkSetPostStatusFn({
									data: { ids: [...selectedIds], status: 'draft' },
								}),
							)
						}
					>
						Unpublish
					</Button>
					<Button
						type='button'
						variant='outline'
						size='sm'
						disabled={busy}
						onClick={() =>
							void runMutation(() =>
								bulkSetPostStatusFn({
									data: { ids: [...selectedIds], status: 'archived' },
								}),
							)
						}
					>
						Archive
					</Button>
					<Button
						type='button'
						variant='destructive'
						size='sm'
						disabled={busy}
						onClick={() => setDeleteTarget({ kind: 'bulk' })}
					>
						Delete
					</Button>
					<Button
						type='button'
						variant='ghost'
						size='sm'
						disabled={busy}
						onClick={() => setSelectedIds(new Set())}
					>
						Clear selection
					</Button>
				</div>
			) : null}

			{posts.items.length === 0 ? (
				<div className='rounded-xl border border-border bg-card p-10 text-center'>
					<h2 className='font-heading text-lg font-semibold'>
						No posts here yet
					</h2>
					<p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
						Write your first article — it becomes a crawlable page with
						structured data the moment you publish.
					</p>
					<Link
						to='/dashboard/blog/new'
						className={cn(
							buttonVariants({ variant: 'outline' }),
							'mt-5 gap-1.5',
						)}
					>
						<IconPlus className='size-4' /> Write a post
					</Link>
				</div>
			) : (
				<>
					<div className='flex items-center gap-2 text-xs text-muted-foreground'>
						<Checkbox
							checked={allSelected}
							indeterminate={!allSelected && selectedIds.size > 0}
							onCheckedChange={toggleSelectAll}
							aria-label='Select all posts'
						/>
						Select all ({posts.items.length})
					</div>

					<ul className='divide-y divide-border rounded-xl border border-border bg-card'>
						{posts.items.map((post) => (
							<li
								key={post.id}
								className='flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap'
							>
								<Checkbox
									checked={selectedIds.has(post.id)}
									onCheckedChange={() => toggleSelect(post.id)}
									aria-label={`Select ${post.title}`}
								/>
								<div className='min-w-0 flex-1'>
									<div className='flex flex-wrap items-center gap-2'>
										<Badge
											variant={
												post.status === 'published' ? 'default' : 'secondary'
											}
											className='h-5 px-1.5 text-[10px]'
										>
											{BLOG_STATUS_LABELS[post.status]}
										</Badge>
										{post.category ? (
											<span className='text-[11px] tracking-wide text-muted-foreground uppercase'>
												{post.category.name}
											</span>
										) : null}
									</div>
									<Link
										to='/dashboard/blog/$id/edit'
										params={{ id: String(post.id) }}
										className='mt-1 block truncate font-medium hover:text-primary'
									>
										{post.title}
									</Link>
									<p className='truncate text-xs text-muted-foreground'>
										/blog/{post.slug} · updated{' '}
										{formatMediumDate(post.updatedAt)}
										{post.publishedAt
											? ` · published ${formatMediumDate(post.publishedAt)}`
											: ''}
										{post.status === 'published'
											? ` · ${post.viewCount.toLocaleString('en-US')} views`
											: ''}
									</p>
								</div>

								<DropdownMenu>
									<DropdownMenuTrigger
										render={
											<Button
												variant='ghost'
												size='icon'
												aria-label={`Actions for ${post.title}`}
												className='text-muted-foreground'
												disabled={busy}
											/>
										}
									>
										<IconDots className='size-4' />
									</DropdownMenuTrigger>
									<DropdownMenuContent align='end'>
										<DropdownMenuItem
											onClick={() =>
												void navigate({
													to: '/dashboard/blog/$id/edit',
													params: { id: String(post.id) },
												})
											}
										>
											<IconPencil className='size-4' />
											Edit
										</DropdownMenuItem>
										{post.status === 'published' ? (
											<DropdownMenuItem
												onClick={() =>
													window.open(`/blog/${post.slug}`, '_blank')
												}
											>
												<IconEye className='size-4' />
												View live
											</DropdownMenuItem>
										) : (
											<DropdownMenuItem
												onClick={() =>
													window.open(`/blog/${post.slug}`, '_blank')
												}
											>
												<IconEye className='size-4' />
												Preview draft
											</DropdownMenuItem>
										)}
										<DropdownMenuSeparator />
										<DropdownMenuItem
											disabled={busy}
											onClick={() =>
												setStatus(
													post,
													post.status === 'published' ? 'draft' : 'published',
												)
											}
										>
											{post.status === 'published' ? 'Unpublish' : 'Publish'}
										</DropdownMenuItem>
										{post.status !== 'archived' ? (
											<DropdownMenuItem
												disabled={busy}
												onClick={() => setStatus(post, 'archived')}
											>
												<IconArchive className='size-4' />
												Archive
											</DropdownMenuItem>
										) : null}
										<DropdownMenuItem
											variant='destructive'
											disabled={busy}
											onClick={() => setDeleteTarget({ kind: 'single', post })}
										>
											<IconTrash className='size-4' />
											Delete
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</li>
						))}
					</ul>

					<nav
						aria-label='Post pages'
						className='flex items-center justify-between gap-4 border-t border-border pt-4'
					>
						<Button
							type='button'
							variant='outline'
							size='sm'
							disabled={filters.page <= 1 || busy}
							onClick={() =>
								navigateWith(currentSearch({ page: filters.page - 1 }))
							}
						>
							Previous
						</Button>
						<span className='text-xs text-muted-foreground'>
							Page {filters.page} of {posts.totalPages} · {posts.total} posts
						</span>
						<Button
							type='button'
							variant='outline'
							size='sm'
							disabled={filters.page >= posts.totalPages || busy}
							onClick={() =>
								navigateWith(currentSearch({ page: filters.page + 1 }))
							}
						>
							Next
						</Button>
					</nav>
				</>
			)}

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open) setDeleteTarget(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							{deleteTarget?.kind === 'bulk'
								? `Delete ${selectedIds.size} posts?`
								: 'Delete this post?'}
						</AlertDialogTitle>
						<AlertDialogDescription>
							This permanently removes the post, its slug redirects and any
							uploaded Cloudinary images. Public URLs will hard-404. This cannot
							be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
							onClick={(event) => {
								event.preventDefault();
								void onDelete();
							}}
						>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
