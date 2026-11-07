import {
	IconArrowLeft,
	IconDeviceFloppy,
	IconLoader2,
	IconPlus,
	IconTrash,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { SERVICE_ICONS } from '@/data/services';
import {
	type ServiceCategoryInput,
	type ServiceCategoryRecord,
	serviceCategoryInputSchema,
	serviceCategoryUpdateSchema,
	serviceIconKeys,
} from '@/lib/services';
import { cn } from '@/lib/utils';
import {
	createServiceCategoryFn,
	updateServiceCategoryFn,
} from '@/server/services/functions';

type GroupForm = { id: string; title: string; items: string };
type FormState = Omit<ServiceCategoryInput, 'outcomes' | 'groups'> & {
	outcomes: string;
	groups: GroupForm[];
};

const EMPTY_FORM: FormState = {
	slug: '',
	name: '',
	iconKey: 'world',
	blurb: '',
	outcomes: '',
	groups: [{ id: 'group-0', title: '', items: '' }],
};

const ICON_LABELS: Record<(typeof serviceIconKeys)[number], string> = {
	world: 'World',
	code: 'Code',
	robot: 'Robot',
	automation: 'Automation',
	speakerphone: 'Speakerphone',
	search: 'Search',
	target: 'Target',
	sitemap: 'Sitemap',
	compass: 'Compass',
	chartLine: 'Chart line',
	lifebuoy: 'Lifebuoy',
};

function serviceToForm(category?: ServiceCategoryRecord): FormState {
	if (!category) return EMPTY_FORM;
	return {
		slug: category.slug,
		name: category.name,
		iconKey: category.iconKey,
		blurb: category.blurb,
		outcomes: category.outcomes.join('\n'),
		groups: category.groups.map((group, index) => ({
			id: `group-${index}`,
			title: group.title ?? '',
			items: group.items.join('\n'),
		})),
	};
}

function formToInput(form: FormState): ServiceCategoryInput {
	return {
		slug: form.slug.trim(),
		name: form.name.trim(),
		iconKey: form.iconKey,
		blurb: form.blurb.trim(),
		outcomes: form.outcomes
			.split('\n')
			.map((item) => item.trim())
			.filter(Boolean),
		groups: form.groups
			.map((group) => ({
				title: group.title.trim() || undefined,
				items: group.items
					.split('\n')
					.map((item) => item.trim())
					.filter(Boolean),
			}))
			.filter((group) => group.items.length > 0),
	};
}

export function ServiceEditorPage({
	category,
}: {
	category?: ServiceCategoryRecord;
}) {
	const router = useRouter();
	const navigate = useNavigate();
	const [form, setForm] = useState(() => serviceToForm(category));
	const [baseline, setBaseline] = useState(() =>
		JSON.stringify(serviceToForm(category)),
	);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const isDirty = JSON.stringify(form) !== baseline;
	const SelectedServiceIcon = SERVICE_ICONS[form.iconKey];

	function update<K extends keyof FormState>(key: K, value: FormState[K]) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	async function onSave(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (saving) return;
		const input = formToInput(form);
		setSaving(true);
		setError(null);
		try {
			if (category) {
				const parsed = serviceCategoryUpdateSchema.safeParse({
					id: category.id,
					...input,
				});
				if (!parsed.success) {
					setError(
						parsed.error.issues[0]?.message ?? 'Check the form and try again.',
					);
					return;
				}
				const updated = await updateServiceCategoryFn({ data: parsed.data });
				const next = serviceToForm(updated);
				setForm(next);
				setBaseline(JSON.stringify(next));
				toast.success('Service updated');
				await router.invalidate();
			} else {
				const parsed = serviceCategoryInputSchema.safeParse(input);
				if (!parsed.success) {
					setError(
						parsed.error.issues[0]?.message ?? 'Check the form and try again.',
					);
					return;
				}
				const created = await createServiceCategoryFn({ data: parsed.data });
				toast.success('Service created');
				await navigate({
					to: '/dashboard/services/$id/edit',
					params: { id: String(created.id) },
					replace: true,
				});
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Save failed');
		} finally {
			setSaving(false);
		}
	}

	return (
		<div className='mx-auto w-full max-w-4xl space-y-6'>
			<header className='flex items-center gap-3'>
				<Link
					to='/dashboard/services'
					aria-label='Back to services'
					className={cn(
						buttonVariants({ variant: 'ghost', size: 'icon' }),
						'text-muted-foreground',
					)}
				>
					<IconArrowLeft className='size-4' />
				</Link>
				<div>
					<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
						Content
					</p>
					<h1 className='mt-1 font-heading text-2xl font-semibold tracking-tight'>
						{category ? `Edit ${category.name}` : 'New service'}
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

			<form onSubmit={onSave} className='space-y-6'>
				<section className='grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2'>
					<div className='space-y-2'>
						<Label htmlFor='service-name'>Name</Label>
						<Input
							id='service-name'
							value={form.name}
							maxLength={160}
							required
							onChange={(event) => update('name', event.target.value)}
						/>
					</div>
					<div className='space-y-2'>
						<Label htmlFor='service-slug'>URL slug</Label>
						<Input
							id='service-slug'
							value={form.slug}
							maxLength={120}
							pattern='[a-z0-9]+(?:-[a-z0-9]+)*'
							placeholder='web-development'
							required
							readOnly={Boolean(category)}
							onChange={(event) => update('slug', event.target.value)}
						/>
						{category ? (
							<p className='text-xs text-muted-foreground'>
								Slugs stay fixed after creation so existing service links keep
								working.
							</p>
						) : null}
					</div>
					<div className='space-y-2'>
						<Label htmlFor='service-icon'>Icon</Label>
						<NativeSelect
							id='service-icon'
							value={form.iconKey}
							onChange={(event) => {
								const iconKey = serviceIconKeys.find(
									(key) => key === event.target.value,
								);
								if (iconKey) update('iconKey', iconKey);
							}}
						>
							{serviceIconKeys.map((key) => (
								<NativeSelectOption key={key} value={key}>
									{ICON_LABELS[key]}
								</NativeSelectOption>
							))}
						</NativeSelect>
						<p className='flex items-center gap-2 text-xs text-muted-foreground'>
							<SelectedServiceIcon className='size-4' aria-hidden />
							Icon preview
						</p>
					</div>
					<div className='space-y-2 sm:col-span-2'>
						<Label htmlFor='service-blurb'>Short description</Label>
						<Textarea
							id='service-blurb'
							value={form.blurb}
							maxLength={400}
							rows={3}
							required
							onChange={(event) => update('blurb', event.target.value)}
						/>
					</div>
					<div className='space-y-2 sm:col-span-2'>
						<Label htmlFor='service-outcomes'>Outcomes</Label>
						<Textarea
							id='service-outcomes'
							value={form.outcomes}
							rows={4}
							required
							placeholder='One outcome per line'
							onChange={(event) => update('outcomes', event.target.value)}
						/>
						<p className='text-xs text-muted-foreground'>
							Enter one outcome per line.
						</p>
					</div>
				</section>

				<section className='space-y-4 rounded-xl border border-border bg-card p-5'>
					<div className='flex flex-wrap items-center justify-between gap-3'>
						<div>
							<h2 className='font-heading text-lg font-semibold'>
								What is included
							</h2>
							<p className='text-sm text-muted-foreground'>
								Add a title and one offering per line for each group.
							</p>
						</div>
						<Button
							type='button'
							variant='outline'
							size='sm'
							className='gap-1.5'
							onClick={() =>
								update('groups', [
									...form.groups,
									{ id: crypto.randomUUID(), title: '', items: '' },
								])
							}
						>
							<IconPlus className='size-4' />
							Add group
						</Button>
					</div>
					{form.groups.map((group, index) => (
						<div
							key={group.id}
							className='grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2'
						>
							<div className='flex items-center justify-between gap-2 sm:col-span-2'>
								<p className='text-sm font-medium'>Group {index + 1}</p>
								<Button
									type='button'
									variant='ghost'
									size='icon-sm'
									aria-label={`Remove group ${index + 1}`}
									onClick={() =>
										update(
											'groups',
											form.groups.filter(
												(_, groupIndex) => groupIndex !== index,
											),
										)
									}
								>
									<IconTrash className='size-4' />
								</Button>
							</div>
							<div className='space-y-2'>
								<Label htmlFor={`group-title-${index}`}>Group title</Label>
								<Input
									id={`group-title-${index}`}
									value={group.title}
									maxLength={120}
									placeholder='Optional'
									onChange={(event) => {
										const groups = [...form.groups];
										groups[index] = { ...group, title: event.target.value };
										update('groups', groups);
									}}
								/>
							</div>
							<div className='space-y-2'>
								<Label htmlFor={`group-items-${index}`}>Offerings</Label>
								<Textarea
									id={`group-items-${index}`}
									value={group.items}
									rows={4}
									required
									placeholder='One offering per line'
									onChange={(event) => {
										const groups = [...form.groups];
										groups[index] = { ...group, items: event.target.value };
										update('groups', groups);
									}}
								/>
							</div>
						</div>
					))}
				</section>

				<div className='flex flex-wrap justify-end gap-2'>
					<Link
						to='/dashboard/services'
						className={cn(buttonVariants({ variant: 'outline' }))}
					>
						Cancel
					</Link>
					<Button type='submit' disabled={saving || !isDirty} className='gap-2'>
						{saving ? (
							<IconLoader2 className='size-4 animate-spin' />
						) : (
							<IconDeviceFloppy className='size-4' />
						)}
						{saving ? 'Saving…' : 'Save service'}
					</Button>
				</div>
			</form>
		</div>
	);
}
