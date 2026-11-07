// Create/edit surface for blog posts. Content lives on the left, SEO & AIO
// controls on the right. Saves call the blog server functions directly and
// invalidate the router so list/detail loaders see the new state.
import {
	IconArrowLeft,
	IconDeviceFloppy,
	IconEye,
	IconLoader2,
	IconTrash,
	IconUpload,
} from '@tabler/icons-react';
import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { useMemo, useRef, useState } from 'react';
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
import {
	BLOG_STATUS_LABELS,
	BLOG_STATUSES,
	type BlogCategory,
	type BlogPostFull,
	deriveExcerpt,
	parseBlogStatus,
	seoChecks,
	slugify,
} from '@/lib/blog';
import type { ServiceCategoryRecord } from '@/lib/services';
import { cn } from '@/lib/utils';
import {
	createPostFn,
	deletePostFn,
	updatePostFn,
} from '@/server/blog/functions';
import { MarkdownEditor } from './markdown-editor';
import { SeoPanel } from './seo-panel';
import { formFromPost, type PostFormState } from './types';
import { useUnsavedChangesGuard } from './use-editor-guards';
import { useImageUpload } from './use-image-upload';

type Props = {
	categories: BlogCategory[];
	serviceCategories: ServiceCategoryRecord[];
	post?: BlogPostFull;
};

export function PostEditorPage({ categories, serviceCategories, post }: Props) {
	const navigate = useNavigate();
	const router = useRouter();
	const [form, setForm] = useState<PostFormState>(() => formFromPost(post));
	// Snapshot captured once on mount; replaced after every successful save
	// so "dirty" means diverged-from-saved.
	const [savedSnapshot, setSavedSnapshot] = useState(() =>
		JSON.stringify(formFromPost(post)),
	);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [savedAt, setSavedAt] = useState<string | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const coverInputRef = useRef<HTMLInputElement>(null);
	const {
		upload: uploadCover,
		uploading: uploadingCover,
		error: coverUploadError,
	} = useImageUpload();

	const isDirty = useMemo(
		() => JSON.stringify(form) !== savedSnapshot,
		[form, savedSnapshot],
	);
	useUnsavedChangesGuard(isDirty, saving);

	const patch = (changes: Partial<PostFormState>) => {
		setForm((current) => ({ ...current, ...changes }));
	};

	async function onCoverFile(file: File) {
		const uploaded = await uploadCover(file);
		if (!uploaded) return;
		// The new asset needs new alt text; don't carry the previous image's
		// description over.
		patch({ coverImageUrl: uploaded.url, coverImageAlt: '' });
	}

	const checks = useMemo(
		() =>
			seoChecks({
				title: form.title,
				slug: form.slug,
				excerpt: form.excerpt,
				metaTitle: form.metaTitle,
				metaDescription: form.metaDescription,
				focusKeyword: form.focusKeyword,
				coverImageUrl: form.coverImageUrl,
				coverImageAlt: form.coverImageAlt,
				keyTakeaways: form.keyTakeaways.map((row) => row.text),
				faq: form.faq.map(({ q, a }) => ({ q, a })),
			}),
		[form],
	);

	async function onSave() {
		if (saving) return;

		// Mirror the server rule locally so admins get instant feedback.
		if (form.coverImageUrl.trim() && !form.coverImageAlt.trim()) {
			setError(
				'Cover image alt text is required — describe the image using natural keywords.',
			);
			return;
		}

		setSaving(true);
		setError(null);
		const payload = {
			slug: form.slugTouched && form.slug.trim() ? form.slug.trim() : undefined,
			title: form.title.trim(),
			excerpt: form.excerpt.trim() || deriveExcerpt(form.contentMd),
			contentMd: form.contentMd,
			coverImageUrl: form.coverImageUrl.trim() || null,
			coverImageAlt: form.coverImageUrl.trim()
				? form.coverImageAlt.trim() || null
				: null,
			metaTitle: form.metaTitle.trim() || null,
			metaDescription: form.metaDescription.trim() || null,
			focusKeyword: form.focusKeyword.trim() || null,
			seoKeywords: form.seoKeywords,
			canonicalUrl: form.canonicalUrl.trim() || null,
			ogImageUrl: form.ogImageUrl.trim() || null,
			noindex: form.noindex,
			keyTakeaways: form.keyTakeaways
				.map((row) => row.text.trim())
				.filter(Boolean),
			faq: form.faq
				.map(({ q, a }) => ({ q: q.trim(), a: a.trim() }))
				.filter((item) => item.q && item.a),
			relatedServiceSlugs: form.relatedServiceSlugs,
			tags: form.tags,
			status: form.status,
			categoryId: form.categoryId,
		};

		try {
			if (post) {
				const saved = await updatePostFn({
					data: { ...payload, id: post.id },
				});
				// Adopt the server's view: slug collisions resolve to e.g.
				// "slug-2", and the status may have been normalized.
				const next = { ...form, slug: saved.slug, status: saved.status };
				setForm(next);
				setSavedSnapshot(JSON.stringify(next));
				setSavedAt(new Date().toLocaleTimeString());
				await router.invalidate();
			} else {
				const created = await createPostFn({ data: payload });
				// Freshly saved — disarm the unsaved-changes blocker for the
				// redirect into edit mode.
				const next = { ...form, slug: created.slug, status: created.status };
				setForm(next);
				setSavedSnapshot(JSON.stringify(next));
				await navigate({
					to: '/dashboard/blog/$id/edit',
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

	async function onDelete() {
		if (!post || saving) return;
		setSaving(true);
		setError(null);
		try {
			await deletePostFn({ data: { id: post.id } });
			// Post is gone — disarm the unsaved-changes blocker for this nav.
			setSavedSnapshot(JSON.stringify(form));
			await navigate({ to: '/dashboard/blog', replace: true });
			await router.invalidate();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Delete failed');
		} finally {
			setSaving(false);
		}
	}

	const previewHref =
		post?.status === 'published'
			? `/blog/${post.slug}`
			: post?.slug
				? `/blog/${post.slug}`
				: null;

	return (
		<div className='space-y-6'>
			<header className='flex flex-wrap items-center justify-between gap-4'>
				<div className='flex items-center gap-3'>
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
							{post ? 'Edit post' : 'New post'}
						</p>
						<h1 className='font-heading text-xl font-semibold tracking-tight'>
							{form.title || 'Untitled'}
						</h1>
					</div>
					<Badge
						variant={form.status === 'published' ? 'default' : 'secondary'}
						className='h-5 px-1.5 text-[10px]'
					>
						{BLOG_STATUS_LABELS[form.status]}
					</Badge>
				</div>
				<div className='flex flex-wrap items-center gap-2'>
					{previewHref ? (
						<a
							href={previewHref}
							target='_blank'
							rel='noreferrer'
							className={cn(
								buttonVariants({ variant: 'outline', size: 'sm' }),
								'gap-1.5',
							)}
						>
							<IconEye className='size-3.5' />
							{post?.status === 'published' ? 'View live' : 'Preview draft'}
						</a>
					) : null}
					{post ? (
						<AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
							<AlertDialogTrigger
								render={
									<Button
										variant='ghost'
										size='sm'
										className='gap-1.5 text-destructive hover:text-destructive'
										disabled={saving}
									/>
								}
							>
								<IconTrash className='size-3.5' />
								Delete
							</AlertDialogTrigger>
							<AlertDialogContent>
								<AlertDialogHeader>
									<AlertDialogTitle>Delete this post?</AlertDialogTitle>
									<AlertDialogDescription>
										This permanently removes the post, its slug redirects and
										any uploaded Cloudinary images. Public URLs will hard-404.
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
										Delete post
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					) : null}
					<Button
						onClick={() => void onSave()}
						disabled={saving || uploadingCover || !form.title.trim()}
						className='gap-1.5'
					>
						<IconDeviceFloppy className='size-4' />
						{saving
							? 'Saving…'
							: `Save ${BLOG_STATUS_LABELS[form.status].toLowerCase()}`}
					</Button>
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
			{savedAt && !error ? (
				<p className='rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700'>
					Saved at {savedAt}.
				</p>
			) : null}

			<div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]'>
				<div className='space-y-5'>
					<div className='space-y-1.5'>
						<Label htmlFor='post-title'>Title</Label>
						<Input
							id='post-title'
							value={form.title}
							placeholder='How we build fast, accessible websites'
							required
							onChange={(event) => {
								const title = event.target.value;
								patch({
									title,
									slug: form.slugTouched ? form.slug : slugify(title),
								});
							}}
						/>
					</div>

					<div className='space-y-1.5'>
						<Label htmlFor='post-slug'>Slug</Label>
						<div className='flex items-center gap-1 rounded-md border border-border bg-muted/30 px-3 py-1.5 text-sm'>
							<span className='shrink-0 text-muted-foreground'>/blog/</span>
							<input
								id='post-slug'
								value={form.slug}
								onChange={(event) =>
									patch({ slug: event.target.value, slugTouched: true })
								}
								className='w-full bg-transparent outline-none'
							/>
						</div>
						<p className='text-[11px] text-muted-foreground'>
							Keep the focus keyword in the slug. Changing it after publishing
							leaves a permanent redirect behind.
						</p>
					</div>

					<div className='grid gap-4 sm:grid-cols-2'>
						<div className='space-y-1.5'>
							<Label htmlFor='post-category'>Category</Label>
							<NativeSelect
								id='post-category'
								className='w-full'
								value={form.categoryId ? String(form.categoryId) : ''}
								onChange={(event) => {
									const parsed = Number.parseInt(event.target.value, 10);
									patch({
										categoryId:
											Number.isInteger(parsed) && parsed > 0 ? parsed : null,
									});
								}}
							>
								<NativeSelectOption value=''>None</NativeSelectOption>
								{categories.map((category) => (
									<NativeSelectOption key={category.id} value={category.id}>
										{category.name}
									</NativeSelectOption>
								))}
							</NativeSelect>
						</div>
						<div className='space-y-1.5'>
							<Label htmlFor='post-status'>Status</Label>
							<NativeSelect
								id='post-status'
								className='w-full'
								value={form.status}
								onChange={(event) =>
									patch({
										status: parseBlogStatus(event.target.value) ?? 'draft',
									})
								}
							>
								{BLOG_STATUSES.map((status) => (
									<NativeSelectOption key={status} value={status}>
										{BLOG_STATUS_LABELS[status]}
									</NativeSelectOption>
								))}
							</NativeSelect>
						</div>
					</div>

					<div className='space-y-1.5'>
						<Label htmlFor='post-excerpt'>Excerpt</Label>
						<Textarea
							id='post-excerpt'
							rows={2}
							value={form.excerpt}
							placeholder='Auto-derived from the article when left blank'
							// Keep wheel scrolling inside the textarea instead of the
							// page-level Lenis smooth scroller.
							data-lenis-prevent
							onChange={(event) => patch({ excerpt: event.target.value })}
						/>
					</div>

					<div className='space-y-2'>
						<div className='flex flex-wrap items-center justify-between gap-2'>
							<Label htmlFor='cover-url'>Cover image</Label>
							<input
								ref={coverInputRef}
								type='file'
								accept='image/jpeg,image/png,image/webp,image/gif,image/avif'
								className='sr-only'
								tabIndex={-1}
								onChange={(event) => {
									const file = event.target.files?.[0];
									event.target.value = '';
									if (file) void onCoverFile(file);
								}}
							/>
							<Button
								type='button'
								variant='outline'
								size='sm'
								disabled={saving || uploadingCover}
								onClick={() => coverInputRef.current?.click()}
								className='gap-1.5'
							>
								{uploadingCover ? (
									<IconLoader2 className='size-3.5 animate-spin' />
								) : (
									<IconUpload className='size-3.5' />
								)}
								{uploadingCover ? 'Uploading…' : 'Upload'}
							</Button>
						</div>
						{coverUploadError ? (
							<p role='alert' className='text-xs text-destructive'>
								{coverUploadError}
							</p>
						) : null}
						{form.coverImageUrl ? (
							<div className='relative overflow-hidden rounded-lg border border-border'>
								<img
									src={form.coverImageUrl}
									alt={form.coverImageAlt || 'Cover preview'}
									loading='lazy'
									className='max-h-52 w-full object-cover'
								/>
								<button
									type='button'
									aria-label='Remove cover'
									className='absolute top-2 right-2 rounded-full bg-background/90 p-1 text-destructive shadow'
									onClick={() =>
										patch({ coverImageUrl: '', coverImageAlt: '' })
									}
								>
									<IconTrash className='size-4' />
								</button>
							</div>
						) : null}
						<Input
							id='cover-url'
							value={form.coverImageUrl}
							placeholder='https://… or upload an image'
							onChange={(event) => patch({ coverImageUrl: event.target.value })}
						/>
						<p className='text-[11px] text-muted-foreground'>
							Paste an external image URL or upload to Cloudinary.
						</p>
						{form.coverImageUrl ? (
							<Input
								aria-label='Cover image alt text'
								value={form.coverImageAlt}
								placeholder='Alt text — describe the image using natural keywords (required)'
								onChange={(event) =>
									patch({ coverImageAlt: event.target.value })
								}
								className={cn(
									!form.coverImageAlt.trim() && 'border-destructive/50',
								)}
							/>
						) : null}
					</div>

					<div className='space-y-1.5'>
						<Label>Article body</Label>
						<MarkdownEditor
							value={form.contentMd}
							onChange={(contentMd) => patch({ contentMd })}
							disabled={saving}
						/>
					</div>
				</div>

				<aside
					// The SEO panel is its own scroll area on large screens; opt out of
					// Lenis so the wheel scrolls it directly.
					data-lenis-prevent
					className='lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto lg:pr-1'
				>
					<SeoPanel
						value={form}
						onChange={patch}
						checks={checks}
						serviceCategories={serviceCategories}
					/>
				</aside>
			</div>
		</div>
	);
}
