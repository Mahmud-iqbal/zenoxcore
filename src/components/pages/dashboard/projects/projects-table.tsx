import {
	IconExternalLink,
	IconSearch,
	IconStar,
	IconTrash,
} from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { type MouseEvent, useEffect, useState } from 'react';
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
import {
	deleteProject,
	setProjectFeatured,
	setProjectStatus,
} from '@/server/admin/projects';

export type AdminProjectRow = {
	id: string;
	client: string;
	title: string;
	slug: string;
	category: string;
	status: 'draft' | 'published';
	featured: boolean;
	sortOrder: number;
	image: string;
	updatedAt: string;
};

type Status = 'draft' | 'published';

export function ProjectsTable({
	projects,
	page,
	total,
	totalPages,
	q,
	status,
}: {
	projects: AdminProjectRow[];
	page: number;
	total: number;
	totalPages: number;
	q?: string;
	status?: Status;
}) {
	const router = useRouter();
	const [busy, setBusy] = useState<string | null>(null);
	const [search, setSearch] = useState(q ?? '');
	const [toDelete, setToDelete] = useState<AdminProjectRow | null>(null);

	useEffect(() => setSearch(q ?? ''), [q]);

	useEffect(() => {
		const timer = setTimeout(() => {
			const next = search.trim();
			if (next === (q ?? '')) return;
			void router.navigate({
				to: '/dashboard/projects',
				search: { page: 1, q: next || undefined, status },
			});
		}, 300);
		return () => clearTimeout(timer);
	}, [search, q, status, router]);

	const pageHref = (target: number) => {
		const params = new URLSearchParams();
		params.set('page', String(target));
		if (q) params.set('q', q);
		if (status) params.set('status', status);
		return `?${params.toString()}`;
	};

	const goTo = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
		event.preventDefault();
		void router.navigate({
			to: '/dashboard/projects',
			search: { page: target, q: q || undefined, status },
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
		await run(toDelete.id, () => deleteProject({ data: { id: toDelete.id } }));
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
						aria-label='Search projects'
						placeholder='Search client, title or slug…'
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						className='pl-9'
					/>
				</div>
				<Select
					value={status ?? 'all'}
					onValueChange={(value) =>
						void router.navigate({
							to: '/dashboard/projects',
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
					{total} {total === 1 ? 'project' : 'projects'}
				</span>
			</div>

			<div className='rounded-lg border border-border bg-card'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Project</TableHead>
							<TableHead>Category</TableHead>
							<TableHead>Status</TableHead>
							<TableHead>Order</TableHead>
							<TableHead className='text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{projects.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={5}
									className='py-10 text-center text-muted-foreground'
								>
									No projects found.
								</TableCell>
							</TableRow>
						) : (
							projects.map((project) => (
								<TableRow key={project.id}>
									<TableCell>
										<div className='flex items-center gap-3'>
											<img
												src={project.image}
												alt=''
												className='size-12 shrink-0 rounded-md border border-border object-cover'
											/>
											<div className='min-w-0'>
												<p className='truncate font-medium'>{project.client}</p>
												<p className='truncate text-xs text-muted-foreground'>
													{project.title}
												</p>
											</div>
										</div>
									</TableCell>
									<TableCell>{project.category}</TableCell>
									<TableCell>
										<Select
											value={project.status}
											onValueChange={(value) => {
												if (value !== 'draft' && value !== 'published') return;
												if (value === project.status) return;
												void run(project.id, () =>
													setProjectStatus({
														data: { id: project.id, status: value as Status },
													}),
												);
											}}
										>
											<SelectTrigger
												size='sm'
												className='w-28'
												aria-label={`Status for ${project.client}`}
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
										<Button
											type='button'
											variant={project.featured ? 'default' : 'ghost'}
											size='icon'
											disabled={busy === project.id}
											title={
												project.featured
													? 'Remove from homepage carousel'
													: 'Add to homepage carousel'
											}
											onClick={() =>
												void run(project.id, () =>
													setProjectFeatured({
														data: {
															id: project.id,
															featured: !project.featured,
														},
													}),
												)
											}
										>
											<IconStar
												className='size-4'
												fill={project.featured ? 'currentColor' : 'none'}
												aria-hidden
											/>
										</Button>
									</TableCell>
									<TableCell>
										<div className='flex items-center justify-end gap-1'>
											<Badge variant='outline' className='mr-1'>
												{project.sortOrder}
											</Badge>
											<Link
												to='/work/$slug'
												params={{ slug: project.slug }}
												target='_blank'
												className={buttonVariants({
													variant: 'ghost',
													size: 'icon',
												})}
												title='View live case study'
											>
												<IconExternalLink className='size-4' aria-hidden />
											</Link>
											<Link
												to='/dashboard/projects/$id/edit'
												params={{ id: project.id }}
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
												onClick={() => setToDelete(project)}
												aria-label={`Delete ${project.client}`}
											>
												<IconTrash
													className='size-4 text-destructive'
													aria-hidden
												/>
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))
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
						<AlertDialogTitle>Delete this project?</AlertDialogTitle>
						<AlertDialogDescription>
							{toDelete
								? `“${toDelete.client}” will be removed from the work page. This cannot be undone.`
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
