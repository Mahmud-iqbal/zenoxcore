import { zodResolver } from '@hookform/resolvers/zod';
import {
	IconArrowLeft,
	IconPlus,
	IconRefresh,
	IconTrash,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import type { ScoreInput } from '@/components/pages/blog/seo-score';
import {
	POST_CATEGORY_OPTIONS,
	POST_STATUS_OPTIONS,
	slugify,
} from '@/components/pages/blog/types';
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
import { renderPostPreview } from '@/server/admin/posts';
import { CoverImageUpload } from './cover-image-upload';
import { type PostFormValues, postSchema } from './schemas';
import { SeoScorePanel } from './seo-score-panel';

function linesToText(values: string[] | undefined) {
	return (values ?? []).join('\n');
}

function textToLines(value: string) {
	return value
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);
}

export function PostForm({
	defaultValues,
	onSubmit,
	submitLabel,
	cancelTo = '/dashboard/blog',
}: {
	defaultValues: PostFormValues;
	onSubmit: (values: PostFormValues) => Promise<void>;
	submitLabel: string;
	cancelTo?: '/dashboard/blog';
}) {
	const [serverError, setServerError] = useState<string | null>(null);
	const [preview, setPreview] = useState(false);
	const [previewHtml, setPreviewHtml] = useState('');
	const [previewError, setPreviewError] = useState<string | null>(null);
	const form = useForm<PostFormValues>({
		resolver: zodResolver(postSchema),
		defaultValues,
	});

	const watched = useWatch({
		control: form.control,
	}) as Partial<PostFormValues>;
	const scoreValues = useMemo<ScoreInput>(
		() => ({
			title: watched.title ?? '',
			slug: watched.slug ?? '',
			excerpt: watched.excerpt ?? '',
			body: watched.body ?? '',
			tags: watched.tags ?? [],
			coverImage: watched.coverImage ?? '',
			coverImageAlt: watched.coverImageAlt ?? '',
			focusKeyword: watched.focusKeyword ?? '',
			metaTitle: watched.metaTitle ?? '',
			metaDescription: watched.metaDescription ?? '',
			canonicalUrl: watched.canonicalUrl ?? '',
			ogImage: watched.ogImage ?? '',
			shortAnswer: watched.shortAnswer ?? '',
			keyTakeaways: watched.keyTakeaways ?? [],
			faqs: watched.faqs ?? [],
			speakable: watched.speakable ?? false,
			authorName: watched.authorName ?? '',
			authorRole: watched.authorRole ?? '',
			authorCredentials: watched.authorCredentials ?? '',
			authorSameAs: watched.authorSameAs ?? [],
			reviewedBy: watched.reviewedBy ?? '',
			reviewedAt: watched.reviewedAt ?? '',
			sources: watched.sources ?? [],
		}),
		[watched],
	);

	const faqs = useFieldArray({ control: form.control, name: 'faqs' });
	const sources = useFieldArray({ control: form.control, name: 'sources' });
	const errors = form.formState.errors;

	const submit = form.handleSubmit(async (values) => {
		setServerError(null);
		try {
			await onSubmit(values);
		} catch (cause) {
			setServerError(
				cause instanceof Error ? cause.message : 'Could not save the post.',
			);
		}
	});

	// Render through the server function so the preview uses the same sanitizer
	// as the published article. Debounced to avoid a request per keystroke.
	useEffect(() => {
		if (!preview) return;
		let cancelled = false;
		const timer = setTimeout(() => {
			renderPostPreview({ data: { body: scoreValues.body } })
				.then((html) => {
					if (cancelled) return;
					setPreviewHtml(html);
					setPreviewError(null);
				})
				.catch(() => {
					if (!cancelled) setPreviewError('Could not render the preview.');
				});
		}, 250);
		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [preview, scoreValues.body]);

	return (
		<form
			onSubmit={submit}
			noValidate
			className='grid gap-6 lg:grid-cols-[1fr_300px]'
		>
			<div className='space-y-6'>
				<Card>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>Article</CardTitle>
					</CardHeader>
					<CardContent className='space-y-5'>
						<Field data-invalid={errors.title ? true : undefined}>
							<FieldLabel htmlFor='field-title'>Title</FieldLabel>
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
									title='Generate from title'
									onClick={() =>
										form.setValue('slug', slugify(watched.title ?? ''), {
											shouldValidate: true,
										})
									}
								>
									<IconRefresh className='size-4' aria-hidden />
								</Button>
							</div>
							<FieldError errors={[errors.slug]} />
						</Field>
						<Field>
							<FieldLabel htmlFor='field-excerpt'>Excerpt</FieldLabel>
							<Textarea
								id='field-excerpt'
								rows={2}
								{...form.register('excerpt')}
							/>
						</Field>
						<Field>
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
										rows={3}
										value={linesToText(field.value)}
										onChange={(event) =>
											field.onChange(textToLines(event.target.value))
										}
									/>
								)}
							/>
						</Field>
						<Field>
							<div className='flex items-center justify-between'>
								<FieldLabel htmlFor='field-body'>Body (Markdown)</FieldLabel>
								<div className='flex gap-1'>
									<Button
										type='button'
										size='sm'
										variant={preview ? 'ghost' : 'secondary'}
										onClick={() => setPreview(false)}
									>
										Write
									</Button>
									<Button
										type='button'
										size='sm'
										variant={preview ? 'secondary' : 'ghost'}
										onClick={() => setPreview(true)}
									>
										Preview
									</Button>
								</div>
							</div>
							{preview ? (
								previewError ? (
									<div
										id='field-body'
										role='alert'
										className='min-h-80 rounded-lg border border-destructive p-4 text-sm text-destructive'
									>
										{previewError}
									</div>
								) : (
									<div
										id='field-body'
										className='prose-article min-h-80 rounded-lg border border-border p-4'
										dangerouslySetInnerHTML={{ __html: previewHtml }}
									/>
								)
							) : (
								<Textarea
									id='field-body'
									rows={18}
									className='font-mono text-sm'
									{...form.register('body')}
								/>
							)}
							<FieldError errors={[errors.body]} />
						</Field>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>Details</CardTitle>
					</CardHeader>
					<CardContent className='grid gap-5 sm:grid-cols-2'>
						<Field>
							<FieldLabel htmlFor='field-category'>Category</FieldLabel>
							<Controller
								control={form.control}
								name='category'
								render={({ field }) => (
									<Select value={field.value} onValueChange={field.onChange}>
										<SelectTrigger id='field-category'>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{POST_CATEGORY_OPTIONS.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
						</Field>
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
											{POST_STATUS_OPTIONS.map((option) => (
												<SelectItem key={option.value} value={option.value}>
													{option.label}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								)}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-author-name'>Author name</FieldLabel>
							<Input id='field-author-name' {...form.register('authorName')} />
						</Field>
						<Field>
							<FieldLabel htmlFor='field-author-role'>Author role</FieldLabel>
							<Input id='field-author-role' {...form.register('authorRole')} />
						</Field>
						<Field>
							<FieldLabel htmlFor='field-author-credentials'>
								Credentials
							</FieldLabel>
							<Input
								id='field-author-credentials'
								{...form.register('authorCredentials')}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-author-same-as'>
								Profile URLs{' '}
								<span className='font-normal text-muted-foreground'>
									(one per line)
								</span>
							</FieldLabel>
							<Controller
								control={form.control}
								name='authorSameAs'
								render={({ field }) => (
									<Textarea
										id='field-author-same-as'
										rows={2}
										value={linesToText(field.value)}
										onChange={(event) =>
											field.onChange(textToLines(event.target.value))
										}
									/>
								)}
							/>
						</Field>
						<label className='flex items-center gap-2 text-sm'>
							<input type='checkbox' {...form.register('featured')} /> Featured
							post
						</label>
						<Badge variant='outline' className='h-fit w-fit'>
							~{scoreValues.body.trim().split(/\s+/).filter(Boolean).length}{' '}
							words
						</Badge>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>Cover image</CardTitle>
					</CardHeader>
					<CardContent className='space-y-5'>
						<Controller
							control={form.control}
							name='coverImage'
							render={({ field }) => (
								<CoverImageUpload
									value={field.value ?? ''}
									onChange={field.onChange}
								/>
							)}
						/>
						<Field>
							<FieldLabel htmlFor='field-cover-image-alt'>Alt text</FieldLabel>
							<Input
								id='field-cover-image-alt'
								{...form.register('coverImageAlt')}
							/>
						</Field>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>SEO</CardTitle>
					</CardHeader>
					<CardContent className='grid gap-5 sm:grid-cols-2'>
						<Field>
							<FieldLabel htmlFor='field-meta-title'>SEO title</FieldLabel>
							<Input id='field-meta-title' {...form.register('metaTitle')} />
						</Field>
						<Field>
							<FieldLabel htmlFor='field-focus-keyword'>
								Focus keyword
							</FieldLabel>
							<Input
								id='field-focus-keyword'
								{...form.register('focusKeyword')}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-meta-description'>
								Meta description
							</FieldLabel>
							<Textarea
								id='field-meta-description'
								rows={3}
								{...form.register('metaDescription')}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-og-image'>
								Open Graph image URL
							</FieldLabel>
							<Input id='field-og-image' {...form.register('ogImage')} />
						</Field>
						<Field>
							<FieldLabel htmlFor='field-canonical-url'>
								Canonical override
							</FieldLabel>
							<Input
								id='field-canonical-url'
								{...form.register('canonicalUrl')}
							/>
						</Field>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>
							AEO — answer engine optimization
						</CardTitle>
					</CardHeader>
					<CardContent className='space-y-5'>
						<Field>
							<FieldLabel htmlFor='field-short-answer'>
								Short answer (40–80 words)
							</FieldLabel>
							<Textarea
								id='field-short-answer'
								rows={4}
								{...form.register('shortAnswer')}
							/>
						</Field>
						<Field>
							<FieldLabel htmlFor='field-key-takeaways'>
								Key takeaways{' '}
								<span className='font-normal text-muted-foreground'>
									(one per line)
								</span>
							</FieldLabel>
							<Controller
								control={form.control}
								name='keyTakeaways'
								render={({ field }) => (
									<Textarea
										id='field-key-takeaways'
										rows={4}
										value={linesToText(field.value)}
										onChange={(event) =>
											field.onChange(textToLines(event.target.value))
										}
									/>
								)}
							/>
						</Field>
						<div id='field-faqs' className='space-y-3'>
							<div className='flex items-center justify-between'>
								<p className='text-sm font-medium'>FAQ questions</p>
								<Button
									type='button'
									variant='outline'
									size='sm'
									onClick={() => faqs.append({ q: '', a: '' })}
								>
									<IconPlus className='size-4' /> Add
								</Button>
							</div>
							{faqs.fields.map((item, index) => (
								<div
									key={item.id}
									className='space-y-2 rounded-lg border border-border p-3'
								>
									<Input
										placeholder='Question?'
										{...form.register(`faqs.${index}.q`)}
									/>
									<Textarea
										rows={3}
										placeholder='Answer'
										{...form.register(`faqs.${index}.a`)}
									/>
									<Button
										type='button'
										variant='ghost'
										size='sm'
										onClick={() => faqs.remove(index)}
									>
										<IconTrash className='size-4' /> Remove
									</Button>
								</div>
							))}
						</div>
						<label className='flex items-center gap-2 text-sm'>
							<input
								type='checkbox'
								id='field-speakable'
								{...form.register('speakable')}
							/>
							Mark answer and headings as speakable
						</label>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='font-heading text-lg'>
							GEO — generative engine optimization
						</CardTitle>
					</CardHeader>
					<CardContent className='space-y-5'>
						<div className='grid gap-5 sm:grid-cols-2'>
							<Field>
								<FieldLabel htmlFor='field-reviewed-by'>Reviewed by</FieldLabel>
								<Input
									id='field-reviewed-by'
									{...form.register('reviewedBy')}
								/>
							</Field>
							<Field>
								<FieldLabel htmlFor='field-reviewed-at'>Review date</FieldLabel>
								<Input
									id='field-reviewed-at'
									type='date'
									{...form.register('reviewedAt')}
								/>
							</Field>
						</div>
						<div id='field-sources' className='space-y-3'>
							<div className='flex items-center justify-between'>
								<p className='text-sm font-medium'>Sources & citations</p>
								<Button
									type='button'
									variant='outline'
									size='sm'
									onClick={() => sources.append({ title: '', url: '' })}
								>
									<IconPlus className='size-4' /> Add source
								</Button>
							</div>
							{sources.fields.map((item, index) => (
								<div
									key={item.id}
									className='grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-[1fr_1.5fr_auto]'
								>
									<Input
										placeholder='Source title'
										{...form.register(`sources.${index}.title`)}
									/>
									<Input
										placeholder='https://…'
										{...form.register(`sources.${index}.url`)}
									/>
									<Button
										type='button'
										variant='ghost'
										size='icon'
										onClick={() => sources.remove(index)}
									>
										<IconTrash className='size-4' />
									</Button>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				{serverError ? (
					<p className='text-sm text-destructive'>{serverError}</p>
				) : null}
			</div>

			<aside className='lg:sticky lg:top-24 lg:self-start'>
				<SeoScorePanel values={scoreValues} />
				<div className='mt-4 flex flex-col gap-2'>
					<Button type='submit' disabled={form.formState.isSubmitting}>
						{form.formState.isSubmitting ? 'Saving…' : submitLabel}
					</Button>
					<Link
						to={cancelTo}
						className='inline-flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground'
					>
						<IconArrowLeft className='size-4' /> Back to posts
					</Link>
				</div>
			</aside>
		</form>
	);
}
