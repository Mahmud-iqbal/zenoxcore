import {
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
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { serviceIcon } from '@/data/services';
import type { ServiceCategoryRecord } from '@/lib/services';
import { cn } from '@/lib/utils';
import { deleteServiceCategoryFn } from '@/server/services/functions';

export function ServiceListPage({
	categories,
}: {
	categories: ServiceCategoryRecord[];
}) {
	const router = useRouter();
	const [deleteTarget, setDeleteTarget] =
		useState<ServiceCategoryRecord | null>(null);
	const [deleting, setDeleting] = useState(false);

	async function onDelete() {
		if (!deleteTarget || deleting) return;
		setDeleting(true);
		try {
			const result = await deleteServiceCategoryFn({
				data: { id: deleteTarget.id },
			});
			if (!result.deleted) {
				toast.error(
					result.reason === 'in-use'
						? 'Update its work projects before deleting this service.'
						: 'At least one service must remain.',
				);
				return;
			}
			await router.invalidate();
			setDeleteTarget(null);
			toast.success('Service deleted');
		} catch (error) {
			toast.error(error instanceof Error ? error.message : 'Delete failed');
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
						Services
					</h1>
					<p className='text-sm text-muted-foreground'>
						{categories.length.toLocaleString('en-US')} service
						{categories.length === 1 ? '' : 's'}
					</p>
				</div>
				<Link
					to='/dashboard/services/new'
					className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
				>
					<IconPlus className='size-4' />
					New service
				</Link>
			</header>

			<div className='overflow-hidden rounded-xl border border-border bg-card'>
				<Table>
					<TableHeader>
						<TableRow className='bg-muted/30 hover:bg-muted/30'>
							<TableHead>Service</TableHead>
							<TableHead className='hidden sm:table-cell'>URL</TableHead>
							<TableHead className='w-24 text-right'>Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{categories.map((category) => {
							const Icon = serviceIcon(category.iconKey);
							return (
								<TableRow key={category.id}>
									<TableCell>
										<div className='flex items-center gap-3'>
											<span className='flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary'>
												<Icon className='size-5' aria-hidden />
											</span>
											<div className='min-w-0'>
												<p className='truncate font-medium'>{category.name}</p>
												<p className='truncate text-xs text-muted-foreground'>
													{category.groups.reduce(
														(total, group) => total + group.items.length,
														0,
													)}{' '}
													offerings
												</p>
											</div>
										</div>
									</TableCell>
									<TableCell className='hidden text-xs text-muted-foreground sm:table-cell'>
										/services/{category.slug}
									</TableCell>
									<TableCell className='text-right'>
										<div className='flex items-center justify-end gap-1'>
											<Link
												to='/dashboard/services/$id/edit'
												params={{ id: String(category.id) }}
												aria-label={`Edit ${category.name}`}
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
												aria-label={`Delete ${category.name}`}
												disabled={categories.length <= 1}
												onClick={() => setDeleteTarget(category)}
											>
												<IconTrash className='size-4' />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</div>

			<AlertDialog
				open={deleteTarget !== null}
				onOpenChange={(open) => {
					if (!open && !deleting) setDeleteTarget(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this service?</AlertDialogTitle>
						<AlertDialogDescription>
							{deleteTarget
								? `${deleteTarget.name} will be permanently removed from the website. Existing links to this service will stop resolving.`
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
							{deleting ? 'Deleting…' : 'Delete service'}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
