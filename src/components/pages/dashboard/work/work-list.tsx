// Admin work index: the portfolio projects that power the public Work page.
// Deleting invalidates the router so the loader refetches the database.
import {
	IconBriefcase,
	IconLoader2,
	IconPencil,
	IconPlus,
	IconTrash,
} from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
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
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { formatMediumDate } from '@/lib/date';
import { cn } from '@/lib/utils';
import {
	WORK_KIND_LABELS,
	WORK_RATIO_LABELS,
	type WorkProject,
} from '@/lib/work';
import { deleteWorkProjectFn } from '@/server/work/functions';

export function WorkListPage({ projects }: { projects: WorkProject[] }) {
	const router = useRouter();
	const [deleteTarget, setDeleteTarget] = useState<WorkProject | null>(null);
	const [deleting, setDeleting] = useState(false);

	async function onDelete() {
		if (!deleteTarget || deleting) return;
		setDeleting(true);
		try {
			await deleteWorkProjectFn({ data: { id: deleteTarget.id } });
			await router.invalidate();
			setDeleteTarget(null);
			toast.success('Project deleted');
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
						Content
					</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight'>
						Work
					</h1>
					<p className='text-sm text-muted-foreground'>
						{projects.length.toLocaleString('en-US')} project
						{projects.length === 1 ? '' : 's'}
					</p>
				</div>
				<Link
					to='/dashboard/work/new'
					className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
				>
					<IconPlus className='size-4' />
					New project
				</Link>
			</header>

			{projects.length === 0 ? (
				<div className='rounded-xl border border-border bg-card p-10 text-center'>
					<div className='mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
						<IconBriefcase className='size-6' />
					</div>
					<h2 className='mt-4 font-heading text-lg font-semibold'>
						No projects yet
					</h2>
					<p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
						Add your first project to replace the example case studies shown on
						the website.
					</p>
					<Link
						to='/dashboard/work/new'
						className={cn(buttonVariants({ size: 'sm' }), 'mt-4 gap-1.5')}
					>
						<IconPlus className='size-4' />
						Add project
					</Link>
				</div>
			) : (
				<div className='overflow-hidden rounded-xl border border-border bg-card'>
					<Table>
						<TableHeader>
							<TableRow className='bg-muted/30 hover:bg-muted/30'>
								<TableHead>Project</TableHead>
								<TableHead className='hidden md:table-cell'>Type</TableHead>
								<TableHead className='hidden lg:table-cell'>Order</TableHead>
								<TableHead className='hidden lg:table-cell'>Updated</TableHead>
								<TableHead className='w-24 text-right'>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{projects.map((project) => (
								<TableRow key={project.id}>
									<TableCell className='max-w-[320px]'>
										<p className='truncate font-medium'>{project.title}</p>
										<p className='truncate text-xs text-muted-foreground'>
											{project.category}
										</p>
									</TableCell>
									<TableCell className='hidden md:table-cell'>
										<div className='flex flex-wrap items-center gap-1.5'>
											<Badge variant='secondary'>
												{WORK_KIND_LABELS[project.kind]}
											</Badge>
											<span className='text-xs text-muted-foreground'>
												{WORK_RATIO_LABELS[project.ratio]}
											</span>
										</div>
									</TableCell>
									<TableCell className='hidden lg:table-cell'>
										<span className='text-xs tabular-nums text-muted-foreground'>
											{project.sortOrder}
										</span>
									</TableCell>
									<TableCell className='hidden lg:table-cell'>
										<span className='text-xs text-muted-foreground'>
											{formatMediumDate(project.updatedAt)}
										</span>
									</TableCell>
									<TableCell className='text-right'>
										<div className='flex items-center justify-end gap-1'>
											<Link
												to='/dashboard/work/$id/edit'
												params={{ id: String(project.id) }}
												aria-label={`Edit ${project.title}`}
												className={cn(
													buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
												)}
											>
												<IconPencil className='size-4' />
											</Link>
											<Button
												type='button'
												variant='ghost'
												size='icon-sm'
												aria-label={`Delete ${project.title}`}
												onClick={() => setDeleteTarget(project)}
											>
												<IconTrash className='size-4' />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			)}

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open && !deleting) setDeleteTarget(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this project?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `${deleteTarget.title} will be permanently removed from the Work page. This cannot be undone.`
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
							{deleting ? 'Deleting…' : 'Delete project'}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
