import { zodResolver } from '@hookform/resolvers/zod';
import {
	IconArrowLeft,
	IconPlus,
	IconRefresh,
	IconTrash,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { slugify } from '@/components/pages/blog/types';
import {
	ProjectGalleryUpload,
	ProjectImageUpload,
} from '@/components/pages/dashboard/projects/project-image-upload';
import {
	type ProjectFormValues,
	projectSchema,
} from '@/components/pages/dashboard/projects/schemas';
import { Badge } from '@/components/ui/badge';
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

export function ProjectForm({
	defaultValues,
	onSubmit,
	submitLabel,
}: {
	defaultValues: ProjectFormValues;
	onSubmit: (values: ProjectFormValues) => Promise<void>;
	submitLabel: string;
}) {
	const [serverError, setServerError] = useState<string | null>(null);
	const form = useForm<ProjectFormValues>({
		resolver: zodResolver(projectSchema),
		defaultValues,
	});
	const errors = form.formState.errors;
	const watched = useWatch({
		control: form.control,
	}) as Partial<ProjectFormValues>;

	const metrics = useFieldArray({ control: form.control, name: 'metrics' });
	const timeline = useFieldArray({ control: form.control, name: 'timeline' });

	const submit = form.handleSubmit(async (values) => {
		setServerError(null);
		try {
			await onSubmit(values);
		} catch (cause) {
			setServerError(
				cause instanceof Error ? cause.message : 'Could not save the project.',
			);
		}
	});

	return (
		<form onSubmit={submit} noValidate className='space-y-6'>
			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Basics</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					<Field data-invalid={errors.client ? true : undefined}>
						<FieldLabel htmlFor='field-client'>Client</FieldLabel>
						<Input id='field-client' {...form.register('client')} />
						<FieldError errors={[errors.client]} />
					</Field>
					<Field data-invalid={errors.title ? true : undefined}>
						<FieldLabel htmlFor='field-title'>Headline</FieldLabel>
						<Input id='field-title' {...form.register('title')} />
						<FieldError errors={[errors.title]} />
					</Field>
					<Field data-invalid={errors.slug ? true : undefined}>
						<FieldLabel htmlFor='field-slug'>URL slug</FieldLabel>
						<div className='flex gap-2'>
							<Input id='field-slug' {...form.register('slug')} />
							<Button
								type='button'
								variant='outline'
								size='icon'
								title='Generate from client name'
								onClick={() =>
									form.setValue('slug', slugify(watched.client ?? ''), {
										shouldValidate: true,
									})
								}
							>
								<IconRefresh className='size-4' aria-hidden />
							</Button>
						</div>
						<FieldError errors={[errors.slug]} />
					</Field>
					<div className='grid gap-5 sm:grid-cols-2'>
						<Field data-invalid={errors.category ? true : undefined}>
							<FieldLabel htmlFor='field-category'>Category</FieldLabel>
							<Input id='field-category' {...form.register('category')} />
							<FieldError errors={[errors.category]} />
						</Field>
						<Field>
							<FieldLabel htmlFor='field-year'>Year</FieldLabel>
							<Input id='field-year' {...form.register('year')} />
						</Field>
					</div>
					<Field data-invalid={errors.summary ? true : undefined}>
						<FieldLabel htmlFor='field-summary'>Summary</FieldLabel>
						<Textarea
							id='field-summary'
							rows={3}
							{...form.register('summary')}
						/>
						<FieldError errors={[errors.summary]} />
					</Field>
					<Field data-invalid={errors.result ? true : undefined}>
						<FieldLabel htmlFor='field-result'>Result badge</FieldLabel>
						<Input id='field-result' {...form.register('result')} />
						<FieldError errors={[errors.result]} />
					</Field>
					<Field data-invalid={errors.liveUrl ? true : undefined}>
						<FieldLabel htmlFor='field-live-url'>Live site URL</FieldLabel>
						<Input id='field-live-url' {...form.register('liveUrl')} />
						<FieldError errors={[errors.liveUrl]} />
					</Field>
					<Field>
						<FieldLabel htmlFor='field-home-description'>
							Homepage description{' '}
							<span className='font-normal text-muted-foreground'>
								(optional, falls back to summary)
							</span>
						</FieldLabel>
						<Input
							id='field-home-description'
							{...form.register('homeDescription')}
						/>
					</Field>
					<div className='grid gap-5 sm:grid-cols-3'>
						<Field>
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
											<SelectItem value='draft'>Draft</SelectItem>
											<SelectItem value='published'>Published</SelectItem>
										</SelectContent>
									</Select>
								)}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-sort-order'>Sort order</FieldLabel>
							<Input
								id='field-sort-order'
								type='number'
								{...form.register('sortOrder', { valueAsNumber: true })}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-featured'>
								Homepage carousel
							</FieldLabel>
							<Controller
								control={form.control}
								name='featured'
								render={({ field }) => (
									<Select
										value={field.value ? 'yes' : 'no'}
										onValueChange={(value) => field.onChange(value === 'yes')}
									>
										<SelectTrigger id='field-featured'>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value='yes'>Featured</SelectItem>
											<SelectItem value='no'>Not featured</SelectItem>
										</SelectContent>
									</Select>
								)}
							/>
						</Field>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>
						Images (Cloudinary)
					</CardTitle>
				</CardHeader>
				<CardContent className='space-y-6'>
					<Field data-invalid={errors.image ? true : undefined}>
						<FieldLabel>Cover image</FieldLabel>
						<Controller
							control={form.control}
							name='image'
							render={({ field }) => (
								<ProjectImageUpload
									value={field.value}
									onChange={field.onChange}
								/>
							)}
						/>
						<FieldError errors={[errors.image]} />
					</Field>
					<Field>
						<FieldLabel htmlFor='field-image-alt'>
							Cover image alt text
						</FieldLabel>
						<Input id='field-image-alt' {...form.register('imageAlt')} />
					</Field>
					<Field>
						<FieldLabel>Gallery images</FieldLabel>
						<Controller
							control={form.control}
							name='gallery'
							render={({ field }) => (
								<ProjectGalleryUpload
									values={field.value}
									onChange={field.onChange}
								/>
							)}
						/>
					</Field>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Story</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					{(
						[
							['challenge', 'The challenge'],
							['approach', 'Our approach'],
							['outcome', 'The outcome'],
						] as const
					).map(([name, label]) => (
						<Field key={name} data-invalid={errors[name] ? true : undefined}>
							<FieldLabel htmlFor={`field-${name}`}>{label}</FieldLabel>
							<Textarea
								id={`field-${name}`}
								rows={4}
								{...form.register(name)}
							/>
							<FieldError errors={[errors[name]]} />
						</Field>
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Scope</CardTitle>
				</CardHeader>
				<CardContent className='space-y-5'>
					{(
						[
							['services', 'Services', 'One per line'],
							['deliverables', 'Deliverables', 'One per line'],
							['technologies', 'Technologies', 'One per line'],
						] as const
					).map(([name, label, hint]) => (
						<Field key={name}>
							<FieldLabel htmlFor={`field-${name}`}>
								{label}{' '}
								<span className='font-normal text-muted-foreground'>
									({hint})
								</span>
							</FieldLabel>
							<Controller
								control={form.control}
								name={name}
								render={({ field }) => (
									<Textarea
										id={`field-${name}`}
										rows={4}
										value={linesToText(field.value)}
										onChange={(event) =>
											field.onChange(textToLines(event.target.value))
										}
									/>
								)}
							/>
						</Field>
					))}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Results</CardTitle>
				</CardHeader>
				<CardContent className='space-y-6'>
					<div className='space-y-3'>
						<div className='flex items-center justify-between'>
							<p className='text-sm font-medium'>Metrics</p>
							<Button
								type='button'
								variant='outline'
								size='sm'
								onClick={() => metrics.append({ value: '', label: '' })}
							>
								<IconPlus className='size-4' aria-hidden /> Add metric
							</Button>
						</div>
						{metrics.fields.map((field, index) => (
							<div key={field.id} className='flex items-end gap-2'>
								<Input
									placeholder='+52%'
									aria-label={`Metric ${index + 1} value`}
									{...form.register(`metrics.${index}.value`)}
								/>
								<Input
									placeholder='Enquiries'
									aria-label={`Metric ${index + 1} label`}
									{...form.register(`metrics.${index}.label`)}
								/>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									onClick={() => metrics.remove(index)}
									aria-label={`Remove metric ${index + 1}`}
								>
									<IconTrash className='size-4' aria-hidden />
								</Button>
							</div>
						))}
					</div>
					<div className='space-y-4 border-t border-border pt-5'>
						<p className='text-sm font-medium'>Testimonial</p>
						<Field>
							<FieldLabel htmlFor='field-quote'>Quote</FieldLabel>
							<Textarea
								id='field-quote'
								rows={3}
								{...form.register('testimonial.quote')}
							/>
						</Field>
						<div className='grid gap-4 sm:grid-cols-2'>
							<Field>
								<FieldLabel htmlFor='field-name'>Name</FieldLabel>
								<Input id='field-name' {...form.register('testimonial.name')} />
							</Field>
							<Field>
								<FieldLabel htmlFor='field-role'>Role</FieldLabel>
								<Input id='field-role' {...form.register('testimonial.role')} />
							</Field>
						</div>
						<p className='text-xs text-muted-foreground'>
							Leave the quote blank to hide the testimonial section.
						</p>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className='font-heading text-lg'>Timeline</CardTitle>
				</CardHeader>
				<CardContent className='space-y-3'>
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={() =>
							timeline.append({ phase: '', duration: '', detail: '' })
						}
					>
						<IconPlus className='size-4' aria-hidden /> Add phase
					</Button>
					{timeline.fields.map((field, index) => (
						<div
							key={field.id}
							className='space-y-3 rounded-lg border border-border p-4'
						>
							<div className='flex items-center justify-between'>
								<Badge variant='secondary'>Phase {index + 1}</Badge>
								<Button
									type='button'
									variant='ghost'
									size='sm'
									onClick={() => timeline.remove(index)}
								>
									Remove
								</Button>
							</div>
							<div className='grid gap-3 sm:grid-cols-2'>
								<Input
									placeholder='Discover'
									aria-label={`Phase ${index + 1} name`}
									{...form.register(`timeline.${index}.phase`)}
								/>
								<Input
									placeholder='Week 1'
									aria-label={`Phase ${index + 1} duration`}
									{...form.register(`timeline.${index}.duration`)}
								/>
							</div>
							<Textarea
								placeholder='What happened in this phase'
								rows={2}
								aria-label={`Phase ${index + 1} detail`}
								{...form.register(`timeline.${index}.detail`)}
							/>
						</div>
					))}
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
					to='/dashboard/projects'
					className={buttonVariants({ variant: 'ghost' })}
				>
					<IconArrowLeft className='size-4' aria-hidden /> Cancel
				</Link>
			</div>
		</form>
	);
}
