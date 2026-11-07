// Dedicated create/edit page for a lead. Saving and deleting call the
// admin-protected server functions, then navigate or invalidate so the list
// reflects the database.
import {
	IconArrowLeft,
	IconDeviceFloppy,
	IconLoader2,
	IconPlus,
	IconTrash,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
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
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { formatMediumDate } from '@/lib/date';
import {
	LEAD_STATUS_LABELS,
	LEAD_STATUSES,
	type Lead,
	type LeadCreateInput,
	type LeadUpdateInput,
	leadCreateSchema,
	leadSubtitle,
	leadTitle,
	leadUpdateSchema,
	parseLeadStatus,
} from '@/lib/lead';
import { cn } from '@/lib/utils';
import {
	createLeadFn,
	deleteLeadFn,
	updateLeadFn,
} from '@/server/leads/functions';
import { statusVariant } from './lead-ui';

type SocialRow = {
	id: string;
	label: string;
	url: string;
};

let socialRowId = 0;

function nextSocialRowId(): string {
	socialRowId += 1;
	return `social-${socialRowId}`;
}

type LeadFormState = {
	name: string;
	occupation: string;
	companyName: string;
	websiteUrl: string;
	socials: SocialRow[];
	phone: string;
	email: string;
	whatsapp: string;
	address: string;
	source: string;
	status: (typeof LEAD_STATUSES)[number];
	notes: string;
};

const EMPTY_LEAD_FORM: LeadFormState = {
	name: '',
	occupation: '',
	companyName: '',
	websiteUrl: '',
	socials: [],
	phone: '',
	email: '',
	whatsapp: '',
	address: '',
	source: '',
	status: 'new',
	notes: '',
};

function leadToForm(lead?: Lead): LeadFormState {
	if (!lead) return EMPTY_LEAD_FORM;
	return {
		name: lead.name ?? '',
		occupation: lead.occupation ?? '',
		companyName: lead.companyName ?? '',
		websiteUrl: lead.websiteUrl ?? '',
		socials: Object.entries(lead.socials).map(([label, url]) => ({
			id: nextSocialRowId(),
			label,
			url,
		})),
		phone: lead.phone ?? '',
		email: lead.email ?? '',
		whatsapp: lead.whatsapp ?? '',
		address: lead.address ?? '',
		source: lead.source ?? '',
		status: lead.status,
		notes: lead.notes ?? '',
	};
}

function socialsFromRows(rows: SocialRow[]): Record<string, string> {
	const socials: Record<string, string> = {};
	for (const row of rows) {
		const label = row.label.trim().toLowerCase();
		const url = row.url.trim();
		if (!label || !url) continue;
		socials[label] = url;
	}
	return socials;
}

function socialsError(rows: SocialRow[]): string | null {
	const seen = new Set<string>();
	for (const row of rows) {
		const label = row.label.trim().toLowerCase();
		const url = row.url.trim();
		if (!label && !url) continue;
		if (!label) return 'Each social link needs a label.';
		if (!url) return `Add a URL for “${label}” or remove the row.`;
		if (seen.has(label)) return `Duplicate social label: “${label}”.`;
		seen.add(label);
	}
	return null;
}

function formToFields(form: LeadFormState) {
	const text = (value: string) => value.trim() || null;
	return {
		name: text(form.name),
		occupation: text(form.occupation),
		companyName: text(form.companyName),
		websiteUrl: text(form.websiteUrl),
		socials: socialsFromRows(form.socials),
		phone: text(form.phone),
		email: text(form.email),
		whatsapp: text(form.whatsapp),
		address: text(form.address),
		source: text(form.source),
		status: form.status,
		notes: text(form.notes),
	};
}

function formToInput(id: number, form: LeadFormState): LeadUpdateInput {
	return { id, ...formToFields(form) };
}

function formToCreateInput(form: LeadFormState): LeadCreateInput {
	return formToFields(form);
}

/** Ignore row IDs when deciding whether the form has unsaved changes. */
function formSnapshot(form: LeadFormState): string {
	return JSON.stringify({
		...form,
		socials: form.socials.map(({ label, url }) => ({ label, url })),
	});
}

export function LeadEditorPage({ lead }: { lead?: Lead }) {
	const router = useRouter();
	const navigate = useNavigate();
	const [form, setForm] = useState<LeadFormState>(() => leadToForm(lead));
	const [baseline, setBaseline] = useState(() => formSnapshot(form));
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const dirty = formSnapshot(form) !== baseline;

	function update<K extends keyof LeadFormState>(
		key: K,
		value: LeadFormState[K],
	) {
		setForm((current) => ({ ...current, [key]: value }));
	}

	function addSocial() {
		update('socials', [
			...form.socials,
			{ id: nextSocialRowId(), label: '', url: '' },
		]);
	}

	function updateSocial(index: number, key: keyof SocialRow, value: string) {
		update(
			'socials',
			form.socials.map((row, rowIndex) =>
				rowIndex === index ? { ...row, [key]: value } : row,
			),
		);
	}

	function removeSocial(index: number) {
		update(
			'socials',
			form.socials.filter((_, rowIndex) => rowIndex !== index),
		);
	}

	function showError(issues: Array<{ message?: string }>) {
		setError(issues[0]?.message ?? 'Check the form and try again.');
	}

	async function onSave(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (saving) return;

		const socialError = socialsError(form.socials);
		if (socialError) {
			setError(socialError);
			return;
		}

		if (lead) {
			const parsed = leadUpdateSchema.safeParse(formToInput(lead.id, form));
			if (!parsed.success) {
				showError(parsed.error.issues);
				return;
			}
			setSaving(true);
			setError(null);
			try {
				const updated = await updateLeadFn({ data: parsed.data });
				const next = leadToForm(updated);
				setForm(next);
				setBaseline(formSnapshot(next));
				toast.success('Lead updated');
				await router.invalidate();
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Save failed');
			} finally {
				setSaving(false);
			}
			return;
		}

		const parsed = leadCreateSchema.safeParse(formToCreateInput(form));
		if (!parsed.success) {
			showError(parsed.error.issues);
			return;
		}
		setSaving(true);
		setError(null);
		try {
			const created = await createLeadFn({ data: parsed.data });
			toast.success('Lead created');
			await navigate({
				to: '/dashboard/leads/$id/edit',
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
		if (!lead || saving) return;
		setConfirmDelete(false);
		setSaving(true);
		setError(null);
		try {
			await deleteLeadFn({ data: { id: lead.id } });
			toast.success('Lead deleted');
			await navigate({ to: '/dashboard/leads', replace: true });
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
						to='/dashboard/leads'
						aria-label='Back to leads'
						className={cn(
							buttonVariants({ variant: 'ghost', size: 'icon' }),
							'text-muted-foreground',
						)}
					>
						<IconArrowLeft className='size-4' />
					</Link>
					<div>
						<p className='font-mono text-xs tracking-[0.24em] text-primary uppercase'>
							{lead ? 'Edit lead' : 'New lead'}
						</p>
						<h1 className='font-heading text-xl font-semibold tracking-tight'>
							{lead ? leadTitle(lead) : 'Add to the pipeline'}
						</h1>
						{lead ? (
							<p className='text-xs text-muted-foreground'>
								{leadSubtitle(lead)} · Added {formatMediumDate(lead.createdAt)}{' '}
								· Updated {formatMediumDate(lead.updatedAt)}
							</p>
						) : (
							<p className='text-xs text-muted-foreground'>
								At least a name, company, email, phone, WhatsApp, or website is
								required.
							</p>
						)}
					</div>
					<Badge variant={statusVariant(form.status)}>
						{LEAD_STATUS_LABELS[form.status]}
					</Badge>
				</div>

				<div className='flex flex-wrap items-center gap-2'>
					{lead ? (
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
									<AlertDialogTitle>Delete this lead?</AlertDialogTitle>
									<AlertDialogDescription>
										This permanently removes the lead and its notes. This cannot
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
										Delete lead
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					) : null}
					<Button
						type='submit'
						form='lead-form'
						size='sm'
						className='gap-1.5'
						disabled={saving || !dirty}
					>
						{saving ? (
							<IconLoader2 className='size-4 animate-spin' />
						) : lead ? (
							<IconDeviceFloppy className='size-4' />
						) : (
							<IconPlus className='size-4' />
						)}
						{saving ? 'Saving…' : lead ? 'Save changes' : 'Create lead'}
					</Button>
				</div>
			</header>

			<form
				id='lead-form'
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

				<div className='grid gap-4 sm:grid-cols-2'>
					<LeadField label='Name' htmlFor='lead-name'>
						<Input
							id='lead-name'
							value={form.name}
							maxLength={200}
							onChange={(event) => update('name', event.target.value)}
						/>
					</LeadField>
					<LeadField label='Company' htmlFor='lead-company'>
						<Input
							id='lead-company'
							value={form.companyName}
							maxLength={200}
							onChange={(event) => update('companyName', event.target.value)}
						/>
					</LeadField>
					<LeadField label='Occupation' htmlFor='lead-occupation'>
						<Input
							id='lead-occupation'
							value={form.occupation}
							maxLength={150}
							onChange={(event) => update('occupation', event.target.value)}
						/>
					</LeadField>
					<LeadField label='Email' htmlFor='lead-email'>
						<Input
							id='lead-email'
							type='email'
							value={form.email}
							maxLength={320}
							onChange={(event) => update('email', event.target.value)}
						/>
					</LeadField>
					<LeadField label='Phone' htmlFor='lead-phone'>
						<Input
							id='lead-phone'
							type='tel'
							value={form.phone}
							maxLength={40}
							onChange={(event) => update('phone', event.target.value)}
						/>
					</LeadField>
					<LeadField label='WhatsApp' htmlFor='lead-whatsapp'>
						<Input
							id='lead-whatsapp'
							type='tel'
							value={form.whatsapp}
							maxLength={40}
							onChange={(event) => update('whatsapp', event.target.value)}
						/>
					</LeadField>
				</div>

				<LeadField label='Website' htmlFor='lead-website'>
					<Input
						id='lead-website'
						type='url'
						value={form.websiteUrl}
						maxLength={2048}
						placeholder='https://…'
						onChange={(event) => update('websiteUrl', event.target.value)}
					/>
				</LeadField>

				<div className='space-y-2'>
					<div className='flex items-center justify-between gap-2'>
						<Label>Socials</Label>
						<Button
							type='button'
							variant='outline'
							size='sm'
							className='gap-1.5'
							onClick={addSocial}
						>
							<IconPlus className='size-4' />
							Add social
						</Button>
					</div>
					{form.socials.length === 0 ? (
						<p className='text-xs text-muted-foreground'>
							Optional: add LinkedIn, X, Instagram, or any other profile link.
						</p>
					) : (
						<div className='space-y-2'>
							{form.socials.map((row, index) => (
								<div
									key={row.id}
									className='flex flex-col gap-2 sm:flex-row sm:items-center'
								>
									<Input
										aria-label={`Social label ${index + 1}`}
										placeholder='linkedin'
										value={row.label}
										maxLength={40}
										className='sm:w-40'
										onChange={(event) =>
											updateSocial(index, 'label', event.target.value)
										}
									/>
									<Input
										aria-label={`Social URL ${index + 1}`}
										type='url'
										placeholder='https://…'
										value={row.url}
										maxLength={2048}
										onChange={(event) =>
											updateSocial(index, 'url', event.target.value)
										}
									/>
									<Button
										type='button'
										variant='ghost'
										size='icon-sm'
										aria-label={`Remove social link ${index + 1}`}
										onClick={() => removeSocial(index)}
									>
										<IconTrash className='size-4' />
									</Button>
								</div>
							))}
						</div>
					)}
				</div>

				<div className='grid gap-4 sm:grid-cols-2'>
					<LeadField label='Source' htmlFor='lead-source'>
						<Input
							id='lead-source'
							value={form.source}
							maxLength={40}
							placeholder='website, referral, linkedin…'
							onChange={(event) => update('source', event.target.value)}
						/>
					</LeadField>
					<LeadField label='Status' htmlFor='lead-status'>
						<NativeSelect
							id='lead-status'
							className='w-full'
							value={form.status}
							onChange={(event) => {
								const status = parseLeadStatus(event.target.value);
								if (status) update('status', status);
							}}
						>
							{LEAD_STATUSES.map((status) => (
								<NativeSelectOption key={status} value={status}>
									{LEAD_STATUS_LABELS[status]}
								</NativeSelectOption>
							))}
						</NativeSelect>
					</LeadField>
				</div>

				<LeadField label='Address' htmlFor='lead-address'>
					<Textarea
						id='lead-address'
						rows={2}
						value={form.address}
						maxLength={2000}
						onChange={(event) => update('address', event.target.value)}
					/>
				</LeadField>

				<LeadField label='Notes' htmlFor='lead-notes'>
					<Textarea
						id='lead-notes'
						rows={6}
						value={form.notes}
						maxLength={20_000}
						placeholder='Conversation history, next steps, context…'
						onChange={(event) => update('notes', event.target.value)}
					/>
				</LeadField>
			</form>
		</div>
	);
}

function LeadField({
	label,
	htmlFor,
	children,
}: {
	label: string;
	htmlFor: string;
	children: React.ReactNode;
}) {
	return (
		<div className='space-y-1.5'>
			<Label htmlFor={htmlFor}>{label}</Label>
			{children}
		</div>
	);
}
