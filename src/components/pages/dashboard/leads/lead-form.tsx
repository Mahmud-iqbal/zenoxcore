import { zodResolver } from '@hookform/resolvers/zod';
import { IconArrowLeft } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
	LEAD_SOURCE_LABELS,
	LEAD_SOURCE_VALUES,
	LEAD_STATUS_LABELS,
	LEAD_STATUS_VALUES,
	type LeadFormValues,
	leadSchema,
} from '@/components/pages/dashboard/leads/schemas';
import { Button, buttonVariants } from '@/components/ui/button';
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

function linesToText(values: string[] | undefined) {
	return (values ?? []).join('\n');
}

function textToLines(value: string) {
	return value
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);
}

export function toDateTimeLocal(value: string | null | undefined): string {
	return value?.includes('T') ? value.slice(0, 16) : '';
}

export function LeadForm({
	defaultValues,
	onSubmit,
	submitLabel,
}: {
	defaultValues: LeadFormValues;
	onSubmit: (values: LeadFormValues) => Promise<void>;
	submitLabel: string;
}) {
	const [serverError, setServerError] = useState<string | null>(null);
	const form = useForm<LeadFormValues>({
		resolver: zodResolver(leadSchema),
		defaultValues,
	});
	const errors = form.formState.errors;

	const submit = form.handleSubmit(async (values) => {
		setServerError(null);
		try {
			await onSubmit(values);
		} catch (cause) {
			setServerError(
				cause instanceof Error ? cause.message : 'Could not save the lead.',
			);
		}
	});

	return (
		<form onSubmit={submit} noValidate className='space-y-6'>
			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Contact</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					<div className='grid gap-5 sm:grid-cols-2'>
						<Field data-invalid={errors.name ? true : undefined}>
							<FieldLabel htmlFor='field-name'>Name</FieldLabel>
							<Input id='field-name' {...form.register('name')} />
							<FieldError errors={[errors.name]} />
						</Field>
						<Field data-invalid={errors.company ? true : undefined}>
							<FieldLabel htmlFor='field-company'>Company</FieldLabel>
							<Input id='field-company' {...form.register('company')} />
							<FieldError errors={[errors.company]} />
						</Field>
						<Field data-invalid={errors.email ? true : undefined}>
							<FieldLabel htmlFor='field-email'>Email</FieldLabel>
							<Input
								id='field-email'
								type='email'
								{...form.register('email')}
							/>
							<FieldError errors={[errors.email]} />
						</Field>
						<Field data-invalid={errors.phone ? true : undefined}>
							<FieldLabel htmlFor='field-phone'>Phone</FieldLabel>
							<Input id='field-phone' {...form.register('phone')} />
							<FieldError errors={[errors.phone]} />
						</Field>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Links & social</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					<Field data-invalid={errors.whatsapp ? true : undefined}>
						<FieldLabel htmlFor='field-whatsapp'>
							WhatsApp number{' '}
							<span className='font-normal text-muted-foreground'>
								(used for a wa.me link)
							</span>
						</FieldLabel>
						<Input id='field-whatsapp' {...form.register('whatsapp')} />
						<FieldError errors={[errors.whatsapp]} />
					</Field>
					{(['website', 'linkedin', 'facebook', 'instagram', 'x'] as const).map(
						(name) => (
							<Field key={name} data-invalid={errors[name] ? true : undefined}>
								<FieldLabel htmlFor={`field-${name}`}>
									{name === 'x'
										? 'X / Twitter'
										: name[0]?.toUpperCase() + name.slice(1)}
								</FieldLabel>
								<Input
									id={`field-${name}`}
									placeholder='https://…'
									{...form.register(name)}
								/>
								<FieldError errors={[errors[name]]} />
							</Field>
						),
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Lead details</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					<div className='grid gap-5 sm:grid-cols-2'>
						<Field data-invalid={errors.source ? true : undefined}>
							<FieldLabel htmlFor='field-source'>Source</FieldLabel>
							<Controller
								control={form.control}
								name='source'
								render={({ field }) => (
									<Select value={field.value} onValueChange={field.onChange}>
										<SelectTrigger id='field-source'>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{LEAD_SOURCE_VALUES.map((value) => (
												<SelectItem key={value} value={value}>
													{LEAD_SOURCE_LABELS[value]}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[errors.source]} />
						</Field>
						<Field data-invalid={errors.status ? true : undefined}>
							<FieldLabel htmlFor='field-status'>Status</FieldLabel>
							<Controller
								control={form.control}
								name='status'
								render={({ field }) => (
									<Select value={field.value} onValueChange={field.onChange}>
										<SelectTrigger id='field-status'>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{LEAD_STATUS_VALUES.map((value) => (
												<SelectItem key={value} value={value}>
													{LEAD_STATUS_LABELS[value]}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
							<FieldError errors={[errors.status]} />
						</Field>
						<Field data-invalid={errors.sourceDetail ? true : undefined}>
							<FieldLabel htmlFor='field-source-detail'>
								Source detail
							</FieldLabel>
							<Input
								id='field-source-detail'
								{...form.register('sourceDetail')}
							/>
							<FieldError errors={[errors.sourceDetail]} />
						</Field>
						<Field data-invalid={errors.service ? true : undefined}>
							<FieldLabel htmlFor='field-service'>Service needed</FieldLabel>
							<Input id='field-service' {...form.register('service')} />
							<FieldError errors={[errors.service]} />
						</Field>
						<Field data-invalid={errors.budget ? true : undefined}>
							<FieldLabel htmlFor='field-budget'>Budget</FieldLabel>
							<Input
								id='field-budget'
								placeholder='$5–10k'
								{...form.register('budget')}
							/>
							<FieldError errors={[errors.budget]} />
						</Field>
						<Field data-invalid={errors.estimatedValue ? true : undefined}>
							<FieldLabel htmlFor='field-estimated-value'>
								Estimated value
							</FieldLabel>
							<Input
								id='field-estimated-value'
								{...form.register('estimatedValue')}
							/>
							<FieldError errors={[errors.estimatedValue]} />
						</Field>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Follow-up</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					<div className='grid gap-5 sm:grid-cols-2'>
						<Field data-invalid={errors.nextFollowUpAt ? true : undefined}>
							<FieldLabel htmlFor='field-next-follow-up'>
								Next follow-up
							</FieldLabel>
							<Input
								id='field-next-follow-up'
								type='datetime-local'
								{...form.register('nextFollowUpAt')}
							/>
							<FieldError errors={[errors.nextFollowUpAt]} />
						</Field>
						<Field data-invalid={errors.lastContactedAt ? true : undefined}>
							<FieldLabel htmlFor='field-last-contacted'>
								Last contacted
							</FieldLabel>
							<Input
								id='field-last-contacted'
								type='datetime-local'
								{...form.register('lastContactedAt')}
							/>
							<FieldError errors={[errors.lastContactedAt]} />
						</Field>
					</div>
					<Field data-invalid={errors.notes ? true : undefined}>
						<FieldLabel htmlFor='field-notes'>Notes</FieldLabel>
						<Textarea id='field-notes' rows={5} {...form.register('notes')} />
						<FieldError errors={[errors.notes]} />
					</Field>
					<Field data-invalid={errors.tags ? true : undefined}>
						<FieldLabel htmlFor='field-tags'>
							Tags{' '}
							<span className='font-normal text-muted-foreground'>
								(one per line)
							</span>
						</FieldLabel>
						<Controller
							control={form.control}
							name='tags'
							render={({ field }) => (
								<Textarea
									id='field-tags'
									rows={2}
									value={linesToText(field.value)}
									onChange={(event) =>
										field.onChange(textToLines(event.target.value))
									}
								/>
							)}
						/>
						<FieldError errors={[errors.tags]} />
					</Field>
				</CardContent>
			</Card>

			{serverError ? (
				<p className='text-sm text-destructive' role='alert'>
					{serverError}
				</p>
			) : null}

			<div className='flex flex-wrap items-center gap-3'>
				<Button type='submit' disabled={form.formState.isSubmitting}>
					{form.formState.isSubmitting ? 'Saving…' : submitLabel}
				</Button>
				<Link
					to='/dashboard/leads'
					className={buttonVariants({ variant: 'ghost' })}
				>
					<IconArrowLeft className='size-4' aria-hidden /> Cancel
				</Link>
			</div>
		</form>
	);
}
