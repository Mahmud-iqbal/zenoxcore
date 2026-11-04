// Minimal category manager: create, rename inline, delete. Deleting a
// category never deletes posts (ON DELETE SET NULL in the schema). Every
// mutation invalidates the router so the list reflects the database.
import {
	IconArrowLeft,
	IconCheck,
	IconPlus,
	IconTrash,
	IconX,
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
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { BlogCategory } from '@/lib/blog';
import { cn } from '@/lib/utils';
import {
	createCategoryFn,
	deleteCategoryFn,
	renameCategoryFn,
} from '@/server/blog/functions';

export function CategoriesPage({ categories }: { categories: BlogCategory[] }) {
	const router = useRouter();
	const [newName, setNewName] = useState('');
	const [editingId, setEditingId] = useState<number | null>(null);
	const [editValue, setEditValue] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function runMutation(action: () => Promise<unknown>) {
		setBusy(true);
		setError(null);
		try {
			await action();
			await router.invalidate();
			return true;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Action failed');
			return false;
		} finally {
			setBusy(false);
		}
	}

	async function onAdd() {
		if (!newName.trim() || busy) return;
		const created = await runMutation(() =>
			createCategoryFn({ data: { name: newName.trim() } }),
		);
		if (created) {
			setNewName('');
			toast.success('Category created');
		}
	}

	async function onRename(id: number) {
		if (!editValue.trim() || busy) return;
		const renamed = await runMutation(() =>
			renameCategoryFn({ data: { id, name: editValue.trim() } }),
		);
		if (renamed) {
			setEditingId(null);
			toast.success('Category renamed');
		}
	}

	async function onDelete(id: number) {
		if (busy) return;
		const deleted = await runMutation(() => deleteCategoryFn({ data: { id } }));
		if (deleted) toast.success('Category deleted');
	}

	return (
		<div className='space-y-6'>
			<header className='flex items-center gap-3'>
				<Link
					to='/dashboard/blog'
					aria-label='Back to posts'
					className={cn(
						buttonVariants({ variant: 'ghost', size: 'icon' }),
						'text-muted-foreground',
					)}
				>
					<IconArrowLeft className='size-4' />
				</Link>
				<div>
					<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
						Staff tools
					</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight'>
						Blog categories
					</h1>
				</div>
			</header>

			{error ? (
				<p
					role='alert'
					className='rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'
				>
					{error}
				</p>
			) : null}

			<form
				className='flex gap-2'
				onSubmit={(event) => {
					event.preventDefault();
					void onAdd();
				}}
			>
				<Input
					value={newName}
					placeholder='New category name…'
					aria-label='New category name'
					onChange={(event) => setNewName(event.target.value)}
				/>
				<Button
					type='submit'
					disabled={busy || !newName.trim()}
					className='gap-1.5'
				>
					<IconPlus className='size-4' /> Add
				</Button>
			</form>

			<ul className='divide-y divide-border rounded-xl border border-border bg-card'>
				{categories.length === 0 ? (
					<li className='p-8 text-center text-sm text-muted-foreground'>
						No categories yet. Create the first one with the form above.
					</li>
				) : (
					categories.map((category) => (
						<li key={category.id} className='flex items-center gap-2 p-3'>
							{editingId === category.id ? (
								<>
									<Input
										value={editValue}
										autoFocus
										aria-label={`Rename ${category.name}`}
										onChange={(event) => setEditValue(event.target.value)}
										onKeyDown={(event) => {
											if (event.key === 'Enter') {
												event.preventDefault();
												void onRename(category.id);
											}
											if (event.key === 'Escape') setEditingId(null);
										}}
									/>
									<Button
										variant='outline'
										size='icon'
										aria-label='Save name'
										disabled={busy}
										onClick={() => void onRename(category.id)}
									>
										<IconCheck className='size-4' />
									</Button>
									<Button
										variant='ghost'
										size='icon'
										aria-label='Cancel rename'
										className='text-muted-foreground'
										disabled={busy}
										onClick={() => setEditingId(null)}
									>
										<IconX className='size-4' />
									</Button>
								</>
							) : (
								<>
									<button
										type='button'
										className='min-w-0 flex-1 truncate rounded px-1 py-0.5 text-left font-medium hover:bg-muted'
										onClick={() => {
											setEditingId(category.id);
											setEditValue(category.name);
										}}
										title='Click to rename'
									>
										{category.name}
									</button>
									<span className='text-xs text-muted-foreground'>
										/{category.slug}
									</span>
									<AlertDialog>
										<AlertDialogTrigger
											render={
												<Button
													variant='ghost'
													size='icon'
													aria-label={`Delete ${category.name}`}
													className='text-muted-foreground hover:text-destructive'
													disabled={busy}
												/>
											}
										>
											<IconTrash className='size-4' />
										</AlertDialogTrigger>
										<AlertDialogContent>
											<AlertDialogHeader>
												<AlertDialogTitle>
													Delete “{category.name}”?
												</AlertDialogTitle>
												<AlertDialogDescription>
													Posts in this category stay — they just become
													uncategorized. The public /blog/category/
													{category.slug} URL will stop resolving.
												</AlertDialogDescription>
											</AlertDialogHeader>
											<AlertDialogFooter>
												<AlertDialogCancel>Cancel</AlertDialogCancel>
												<AlertDialogAction
													className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
													onClick={(event) => {
														event.preventDefault();
														void onDelete(category.id);
													}}
												>
													Delete category
												</AlertDialogAction>
											</AlertDialogFooter>
										</AlertDialogContent>
									</AlertDialog>
								</>
							)}
						</li>
					))
				)}
			</ul>
			<p className='text-xs text-muted-foreground'>
				Renaming keeps the category slug stable so archive URLs keep working.
				Deleting a category keeps its posts — they just become uncategorized.
			</p>
		</div>
	);
}
