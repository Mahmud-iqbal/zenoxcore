import { zodResolver } from '@hookform/resolvers/zod';
import { IconTrash } from '@tabler/icons-react';
import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
	emptyFollowUpValues,
	FOLLOW_UP_KIND_LABELS,
	FOLLOW_UP_KIND_VALUES,
	type FollowUpFormValues,
	followUpSchema,
} from '@/components/pages/dashboard/leads/schemas';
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
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { addLeadFollowUp, deleteLeadFollowUp } from '@/server/admin/leads';

type FollowUpRow = {
	id: string;
	kind: (typeof FOLLOW_UP_KIND_VALUES)[number];
	note: string | null;
	occurredAt: string;
	nextFollowUpAt: string | null;
};

function formatDate(value: string) {
	return new Intl.DateTimeFormat('en-GB', {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(new Date(value));
}

export function FollowUpPanel({
	leadId,
	followUps,
}: {
	leadId: string;
	followUps: FollowUpRow[];
}) {
	const router = useRouter();
	const [serverError, setServerError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);
	const [toDelete, setToDelete] = useState<FollowUpRow | null>(null);
	const form = useForm<FollowUpFormValues>({
		resolver: zodResolver(followUpSchema),
		defaultValues: emptyFollowUpValues,
	});
	const errors = form.formState.errors;

	const submit = form.handleSubmit(async (values) => {
		setBusy(true);
		setServerError(null);
		try {
			await addLeadFollowUp({ data: { id: leadId, followUp: values } });
			form.reset(emptyFollowUpValues);
			await router.invalidate();
		} catch (cause) {
			setServerError(
				cause instanceof Error ? cause.message : 'Could not add the follow-up.',
			);
		} finally {
			setBusy(false);
		}
	});

	const confirmDelete = async () => {
		if (!toDelete) return;
		setBusy(true);
		try {
			await deleteLeadFollowUp({
				data: { id: leadId, followUpId: toDelete.id },
			});
			setToDelete(null);
			await router.invalidate();
		} finally {
			setBusy(false);
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className='font-heading text-lg'>
					Follow-up timeline
				</CardTitle>
			</CardHeader>
			<CardContent className='space-y-6'>
				<form
					onSubmit={submit}
					noValidate
					className='space-y-4 rounded-lg border border-border p-4'
				>
					<Field data-invalid={errors.kind ? true : undefined}>
						<FieldLabel htmlFor='field-follow-up-kind'>Type</FieldLabel>
						<Controller
							control={form.control}
							name='kind'
							render={({ field }) => (
								<Select value={field.value} onValueChange={field.onChange}>
									<SelectTrigger id='field-follow-up-kind'>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{FOLLOW_UP_KIND_VALUES.map((value) => (
											<SelectItem key={value} value={value}>
												{FOLLOW_UP_KIND_LABELS[value]}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							)}
						/>
						<FieldError errors={[errors.kind]} />
					</Field>
					<Field data-invalid={errors.note ? true : undefined}>
						<FieldLabel htmlFor='field-follow-up-note'>Note</FieldLabel>
						<Textarea
							id='field-follow-up-note'
							rows={3}
							{...form.register('note')}
						/>
						<FieldError errors={[errors.note]} />
					</Field>
					<div className='grid gap-4 sm:grid-cols-2'>
						<Field data-invalid={errors.occurredAt ? true : undefined}>
							<FieldLabel htmlFor='field-follow-up-occurred'>When</FieldLabel>
							<Input
								id='field-follow-up-occurred'
								type='datetime-local'
								{...form.register('occurredAt')}
							/>
							<FieldError errors={[errors.occurredAt]} />
						</Field>
						<Field data-invalid={errors.nextFollowUpAt ? true : undefined}>
							<FieldLabel htmlFor='field-follow-up-next'>
								Next follow-up
							</FieldLabel>
							<Input
								id='field-follow-up-next'
								type='datetime-local'
								{...form.register('nextFollowUpAt')}
							/>
							<FieldError errors={[errors.nextFollowUpAt]} />
						</Field>
					</div>
					{serverError ? (
						<p className='text-sm text-destructive' role='alert'>
							{serverError}
						</p>
					) : null}
					<Button type='submit' size='sm' disabled={busy}>
						{busy ? 'Saving…' : 'Add follow-up'}
					</Button>
				</form>

				{followUps.length === 0 ? (
					<p className='text-sm text-muted-foreground'>
						No follow-ups logged yet.
					</p>
				) : (
					<ol className='space-y-3'>
						{followUps.map((item) => (
							<li
								key={item.id}
								className='rounded-lg border border-border bg-muted/20 p-4'
							>
								<div className='flex items-start justify-between gap-3'>
									<div className='flex flex-wrap items-center gap-2'>
										<Badge variant='secondary'>
											{FOLLOW_UP_KIND_LABELS[item.kind]}
										</Badge>
										<span className='text-xs text-muted-foreground'>
											{formatDate(item.occurredAt)}
										</span>
									</div>
									<Button
										type='button'
										variant='ghost'
										size='icon'
										disabled={busy}
										onClick={() => setToDelete(item)}
										aria-label='Delete follow-up'
									>
										<IconTrash
											className='size-4 text-destructive'
											aria-hidden
										/>
									</Button>
								</div>
								{item.note ? (
									<p className='mt-3 text-sm leading-relaxed'>{item.note}</p>
								) : null}
								{item.nextFollowUpAt ? (
									<p className='mt-2 text-xs text-muted-foreground'>
										Next: {formatDate(item.nextFollowUpAt)}
									</p>
								) : null}
							</li>
						))}
					</ol>
				)}
			</CardContent>

			<AlertDialog
				open={Boolean(toDelete)}
				onOpenChange={(open) => {
					if (!open) setToDelete(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete this follow-up?</AlertDialogTitle>
						<AlertDialogDescription>
							The timeline entry will be removed. This cannot be undone.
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
		</Card>
	);
}
