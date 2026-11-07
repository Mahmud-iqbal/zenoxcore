// Dedicated create/edit page for a portfolio project. Saving and deleting
// call the admin-protected server functions, then navigate or invalidate so
// the list and the public Work page reflect the database.
import {
	IconArrowLeft,
	IconDeviceFloppy,
	IconLoader2,
	IconPlus,
	IconTrash,
	IconUpload,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { type FormEvent, type ReactNode, useRef, useState } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import type { ServiceCategoryRecord } from '@/lib/services';
import { cn } from '@/lib/utils';
import {
	type WorkProject,
	type WorkProjectInput,
	workProjectInputSchema,
	workProjectUpdateSchema,
} from '@/lib/work';
import {
	createWorkProjectFn,
	deleteWorkProjectFn,
	updateWorkProjectFn,
} from '@/server/work/functions';
import { useImageUpload } from './use-image-upload';

type WorkFormState = {
	title: string;
	category: string;
	serviceSlug: string;
	summary: string;
	challenge: string;
	solution: string;
	result: string;
	tags: string;
	featured: boolean;
	image: string;
};

const EMPTY_WORK_FORM: WorkFormState = {
	title: '',
	category: '',
	serviceSlug: '',
	summary: '',
	challenge: '',
	solution: '',
	result: '',
	tags: '',
	featured: false,
	image: '',
};

function workToForm(project?: WorkProject): WorkFormState {
	if (!project) return EMPTY_WORK_FORM;
	return {
		title: project.title,
		category: project.category,
		serviceSlug: project.serviceSlug,
		summary: project.summary,
		challenge: project.challenge,
		solution: project.solution,
		result: project.result,
		tags: project.tags.join(', '),
		featured: Boolean(project.featured),
		image: project.image ?? '',
	};
}

function formToInput(form: WorkFormState): WorkProjectInput {
	const tags = [
		...new Set(
			form.tags
				.split(',')
				.map((tag) => tag.trim())
				.filter(Boolean),
		),
	];

	return {
		title: form.title.trim(),
		category: form.category.trim(),
		serviceSlug: form.serviceSlug.trim(),
		summary: form.summary.trim(),
		challenge: form.challenge.trim(),
		solution: form.solution.trim(),
		result: form.result.trim(),
		tags,
		featured: form.featured,
		image: form.image.trim() || null,
	};
}

export function WorkEditorPage({
	project,
	serviceCategories,
}: {
	project?: WorkProject;
	serviceCategories: ServiceCategoryRecord[];
}) {
	const router = useRouter();
	const navigate = useNavigate();
	const [form, setForm] = useState<WorkFormState>(() => workToForm(project));
	const [baseline, setBaseline] = useState(() => JSON.stringify(form));
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const fileInputRef = useRef<HTMLInputElement>(null);
	const { upload, uploading, error: uploadError } = useImageUpload();

	const dirty = JSON.stringify(form) !== baseline;
	const selectedServiceExists = serviceCategories.some(
		(service) => service.slug === form.serviceSlug,
	);

	function update<K extends keyof WorkFormState>(
		key: K,
		value: WorkFormState[K],
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	async function onImageFile(file: File) {
		const uploaded = await upload(file);
		if (!uploaded) return;
		update('image', uploaded.url);
	}

	function showError(issues: Array<{ message?: string }>) {
		setError(issues[0]?.message ?? 'Check the form and try again.');
	}

	async function onSave(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (saving || uploading) return;

		if (project) {
			const parsed = workProjectUpdateSchema.safeParse({
				id: project.id,
				...formToInput(form),
			});
			if (!parsed.success) {
				showError(parsed.error.issues);
				return;
			}

			setSaving(true);
			setError(null);
			try {
				const updated = await updateWorkProjectFn({ data: parsed.data });
				const next = workToForm(updated);
				setForm(next);
				setBaseline(JSON.stringify(next));
				toast.success('Project updated');
				await router.invalidate();
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Save failed');
			} finally {
				setSaving(false);
			}
			return;
		}

		const parsed = workProjectInputSchema.safeParse(formToInput(form));
		if (!parsed.success) {
			showError(parsed.error.issues);
			return;
		}

		setSaving(true);
		setError(null);
		try {
			const created = await createWorkProjectFn({ data: parsed.data });
			toast.success('Project created');
			await navigate({
				to: '/dashboard/work/$id/edit',
				params: { id: String(created.id) },
				replace: true,
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Create failed');
		} finally {
			setSaving(false);
		}
	}

	async function onDelete() {
		if (!project || saving) return;
		setConfirmDelete(false);
		setSaving(true);
		setError(null);
		try {
			await deleteWorkProjectFn({ data: { id: project.id } });
			toast.success('Project deleted');
			await navigate({ to: '/dashboard/work', replace: true });
			await router.invalidate();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Delete failed');
		} finally {
			setSaving(false);
		}
	}

	return (
		<div className='space-y-6'>
			<header className='flex flex-wrap items-center justify-between gap-4'>
				<div className='flex items-center gap-3'>
					<Link
						to='/dashboard/work'
						aria-label='Back to work'
						className={cn(
							buttonVariants({ variant: 'ghost', size: 'icon' }),
							'text-muted-foreground',
						)}
					>
						<IconArrowLeft className='size-4' />
					</Link>
					<div>
						<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
							{project ? 'Edit project' : 'New project'}
						</p>
						<h1 className='font-heading text-xl font-semibold tracking-tight'>
							{project ? project.title : 'Add a case study'}
						</h1>
						<p className='text-xs text-muted-foreground'>
							{project
								? 'Changes appear on the public Work page immediately.'
								: 'Add a portfolio project to showcase on the Work page.'}
						</p>
					</div>
				</div>

				<div className='flex flex-wrap items-center gap-2'>
					{project ? (
						<AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
							<AlertDialogTrigger
								render={
									<Button
										type='button'
										variant='ghost'
										size='sm'
										className='gap-1.5 text-destructive hover:text-destructive'
										disabled={saving}
									/>
								}
							>
								<IconTrash className='size-4' />
								Delete
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Delete this project?</AlertDialogTitle>
									<AlertDialogDescription>
										This permanently removes the project from the Work page.
										This cannot be undone.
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
										Delete project
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					) : null}
					<Button
						type='submit'
						form='work-form'
						size='sm'
						className='gap-1.5'
						disabled={saving || uploading || !dirty}
					>
						{saving ? (
							<IconLoader2 className='size-4 animate-spin' />
						) : project ? (
							<IconDeviceFloppy className='size-4' />
						) : (
							<IconPlus className='size-4' />
						)}
						{saving ? 'Saving…' : project ? 'Save changes' : 'Create project'}
					</Button>
				</div>
			</header>

			<form
				id='work-form'
				onSubmit={onSave}
				className='space-y-5 rounded-xl border border-border bg-card p-4'
			>
				{error ? (
					<p
						role='alert'
						className='rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive'
					>
						{error}
					</p>
				) : null}

				<WorkField label='Title' htmlFor='work-title'>
					<Input
						id='work-title'
						value={form.title}
						maxLength={200}
						placeholder='Retail store rebuild'
						onChange={(event) => update('title', event.target.value)}
					/>
				</WorkField>

				<div className='grid gap-4 sm:grid-cols-2'>
					<WorkField
						label='Service'
						htmlFor='work-service'
						hint='Required. Controls the service link in the case study.'
					>
						<NativeSelect
							id='work-service'
							className='w-full'
							value={form.serviceSlug}
							required
							onChange={(event) => {
								const serviceSlug = event.target.value;
								const service = serviceCategories.find(
									(entry) => entry.slug === serviceSlug,
								);
								setForm((current) => ({
									...current,
									serviceSlug,
									category: service?.name ?? current.category,
								}));
							}}
						>
							<NativeSelectOption value=''>
								Select a service…
							</NativeSelectOption>
							{form.serviceSlug && !selectedServiceExists ? (
								<NativeSelectOption value={form.serviceSlug}>
									{form.category || form.serviceSlug} (unavailable — choose a
									replacement)
								</NativeSelectOption>
							) : null}
							{serviceCategories.map((service) => (
								<NativeSelectOption key={service.slug} value={service.slug}>
									{service.name}
								</NativeSelectOption>
							))}
						</NativeSelect>
						{form.serviceSlug && !selectedServiceExists ? (
							<p role='alert' className='text-xs text-destructive'>
								This project points to a service that no longer exists. Choose
								an available service before saving.
							</p>
						) : null}
					</WorkField>
					<WorkField label='Category' htmlFor='work-category'>
						<Input
							id='work-category'
							value={form.category}
							maxLength={120}
							placeholder='Web Development'
							onChange={(event) => update('category', event.target.value)}
						/>
					</WorkField>
				</div>

				<WorkField label='Summary' htmlFor='work-summary'>
					<Textarea
						id='work-summary'
						rows={2}
						value={form.summary}
						maxLength={400}
						placeholder='A faster storefront with a checkout built to convert.'
						onChange={(event) => update('summary', event.target.value)}
					/>
				</WorkField>

				<div className='grid gap-4 lg:grid-cols-3'>
					<WorkField label='Challenge' htmlFor='work-challenge'>
						<Textarea
							id='work-challenge'
							rows={5}
							value={form.challenge}
							maxLength={5_000}
							onChange={(event) => update('challenge', event.target.value)}
						/>
					</WorkField>
					<WorkField label='Solution' htmlFor='work-solution'>
						<Textarea
							id='work-solution'
							rows={5}
							value={form.solution}
							maxLength={5_000}
							onChange={(event) => update('solution', event.target.value)}
						/>
					</WorkField>
					<WorkField label='Result' htmlFor='work-result'>
						<Textarea
							id='work-result'
							rows={5}
							value={form.result}
							maxLength={5_000}
							onChange={(event) => update('result', event.target.value)}
						/>
					</WorkField>
				</div>

				<WorkField
					label='Tags'
					htmlFor='work-tags'
					hint='Comma separated, up to 20 tags.'
				>
					<Input
						id='work-tags'
						value={form.tags}
						placeholder='Shopify, Design, SEO'
						onChange={(event) => update('tags', event.target.value)}
					/>
				</WorkField>

				<div className='flex items-center justify-between rounded-xl border border-border bg-muted/20 p-4'>
					<div className='space-y-0.5'>
						<Label
							htmlFor='work-featured'
							className='cursor-pointer text-sm font-medium'
						>
							Featured project
						</Label>
						<p className='text-xs text-muted-foreground'>
							Feature this project at the top of the public Work page. Only one
							project can be featured at a time.
						</p>
					</div>
					<Checkbox
						id='work-featured'
						checked={form.featured}
						onCheckedChange={(checked) => update('featured', Boolean(checked))}
					/>
				</div>

				<div className='space-y-2'>
					<div className='flex flex-wrap items-center justify-between gap-2'>
						<Label htmlFor='work-image'>Project image</Label>
						<input
							ref={fileInputRef}
							type='file'
							accept='image/jpeg,image/png,image/webp,image/gif,image/avif'
							className='sr-only'
							tabIndex={-1}
							onChange={(event) => {
								const file = event.target.files?.[0];
								event.target.value = '';
								if (file) void onImageFile(file);
							}}
						/>
						<Button
							type='button'
							variant='outline'
							size='sm'
							disabled={saving || uploading}
							onClick={() => fileInputRef.current?.click()}
							className='gap-1.5'
						>
							{uploading ? (
								<IconLoader2 className='size-3.5 animate-spin' />
							) : (
								<IconUpload className='size-3.5' />
							)}
							{uploading ? 'Uploading…' : 'Upload'}
						</Button>
					</div>
					{uploadError ? (
						<p role='alert' className='text-xs text-destructive'>
							{uploadError}
						</p>
					) : null}
					{form.image ? (
						<div className='relative overflow-hidden rounded-lg border border-border'>
							<img
								src={form.image}
								alt={form.title || 'Project preview'}
								loading='lazy'
								className='max-h-64 w-full object-cover'
							/>
							<button
								type='button'
								aria-label='Remove image'
								className='absolute top-2 right-2 rounded-full bg-background/90 p-1 text-destructive shadow transition-colors hover:bg-background'
								onClick={() => update('image', '')}
							>
								<IconTrash className='size-4' />
							</button>
						</div>
					) : null}
					<Input
						id='work-image'
						type='url'
						value={form.image}
						maxLength={2048}
						placeholder='https://… or upload an image'
						onChange={(event) => update('image', event.target.value)}
					/>
					<p className='text-xs text-muted-foreground'>
						Paste an external image URL or upload to Cloudinary.
					</p>
				</div>
			</form>
		</div>
	);
}

function WorkField({
	label,
	htmlFor,
	hint,
	children,
}: {
	label: string;
	htmlFor: string;
	hint?: string;
	children: ReactNode;
}) {
	return (
		<div className='space-y-1.5'>
			<Label htmlFor={htmlFor}>{label}</Label>
			{children}
			{hint ? <p className='text-xs text-muted-foreground'>{hint}</p> : null}
		</div>
	);
}
