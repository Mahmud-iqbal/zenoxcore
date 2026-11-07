// Dedicated create/edit page for a portfolio project. Saving and deleting
// call the admin-protected server functions, then navigate or invalidate so
// the list and the public Work page reflect the database.
import {
	IconArrowLeft,
	IconDeviceFloppy,
	IconLoader2,
	IconPlus,
	IconTrash,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { type FormEvent, type ReactNode, useState } from 'react';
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
import { Label } from '@/components/ui/label';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { categories as serviceCategories } from '@/data/services';
import { cn } from '@/lib/utils';
import {
	parseWorkKind,
	parseWorkRatio,
	WORK_KIND_LABELS,
	WORK_KINDS,
	WORK_RATIO_LABELS,
	WORK_RATIOS,
	type WorkKind,
	type WorkProject,
	type WorkProjectInput,
	type WorkRatio,
	workProjectInputSchema,
	workProjectUpdateSchema,
} from '@/lib/work';
import {
	createWorkProjectFn,
	deleteWorkProjectFn,
	updateWorkProjectFn,
} from '@/server/work/functions';

type WorkFormState = {
	title: string;
	category: string;
	serviceSlug: string;
	summary: string;
	challenge: string;
	solution: string;
	result: string;
	tags: string;
	hue: string;
	kind: WorkKind;
	ratio: WorkRatio;
	image: string;
	sortOrder: string;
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
	hue: '285',
	kind: 'site',
	ratio: 'wide',
	image: '',
	sortOrder: '0',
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
		hue: String(project.hue),
		kind: project.kind,
		ratio: project.ratio,
		image: project.image ?? '',
		sortOrder: String(project.sortOrder),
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
		hue: Number.parseInt(form.hue, 10),
		kind: form.kind,
		ratio: form.ratio,
		image: form.image.trim() || null,
		sortOrder: Number.parseInt(form.sortOrder, 10),
	};
}

export function WorkEditorPage({ project }: { project?: WorkProject }) {
	const router = useRouter();
	const navigate = useNavigate();
	const [form, setForm] = useState<WorkFormState>(() => workToForm(project));
	const [baseline, setBaseline] = useState(() => JSON.stringify(form));
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const dirty = JSON.stringify(form) !== baseline;

	function update<K extends keyof WorkFormState>(
		key: K,
		value: WorkFormState[K],
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	function showError(issues: Array<{ message?: string }>) {
		setError(issues[0]?.message ?? 'Check the form and try again.');
	}

	async function onSave(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (saving) return;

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
								: 'The first project by order is featured on the Work page.'}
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
						disabled={saving || !dirty}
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
						hint='Controls the service link in the case study.'
					>
						<NativeSelect
							id='work-service'
							className='w-full'
							value={form.serviceSlug}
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
							{serviceCategories.map((service) => (
								<NativeSelectOption key={service.slug} value={service.slug}>
									{service.name}
								</NativeSelectOption>
							))}
						</NativeSelect>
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

				<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
					<WorkField
						label='Accent hue'
						htmlFor='work-hue'
						hint='0–360, used for the generated preview.'
					>
						<Input
							id='work-hue'
							type='number'
							min={0}
							max={360}
							value={form.hue}
							onChange={(event) => update('hue', event.target.value)}
						/>
					</WorkField>
					<WorkField label='Preview style' htmlFor='work-kind'>
						<NativeSelect
							id='work-kind'
							className='w-full'
							value={form.kind}
							onChange={(event) => {
								const kind = parseWorkKind(event.target.value);
								if (kind) update('kind', kind);
							}}
						>
							{WORK_KINDS.map((kind) => (
								<NativeSelectOption key={kind} value={kind}>
									{WORK_KIND_LABELS[kind]}
								</NativeSelectOption>
							))}
						</NativeSelect>
					</WorkField>
					<WorkField label='Card ratio' htmlFor='work-ratio'>
						<NativeSelect
							id='work-ratio'
							className='w-full'
							value={form.ratio}
							onChange={(event) => {
								const ratio = parseWorkRatio(event.target.value);
								if (ratio) update('ratio', ratio);
							}}
						>
							{WORK_RATIOS.map((ratio) => (
								<NativeSelectOption key={ratio} value={ratio}>
									{WORK_RATIO_LABELS[ratio]}
								</NativeSelectOption>
							))}
						</NativeSelect>
					</WorkField>
					<WorkField
						label='Order'
						htmlFor='work-order'
						hint='Lower numbers appear first.'
					>
						<Input
							id='work-order'
							type='number'
							min={0}
							max={9_999}
							value={form.sortOrder}
							onChange={(event) => update('sortOrder', event.target.value)}
						/>
					</WorkField>
				</div>

				<WorkField
					label='Image URL'
					htmlFor='work-image'
					hint='Leave blank to use the generated preview.'
				>
					<Input
						id='work-image'
						type='url'
						value={form.image}
						maxLength={2048}
						placeholder='https://…'
						onChange={(event) => update('image', event.target.value)}
					/>
				</WorkField>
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
