import { zodResolver } from '@hookform/resolvers/zod';
import { IconChecks, IconMessage } from '@tabler/icons-react';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { type CommentValues, commentSchema } from '@/lib/comment-schema';
import { submitComment } from '@/server/comments';
import type { CommentView } from './types';

export function CommentSection({
	postId,
	comments,
}: {
	postId: string;
	comments: CommentView[];
}) {
	const [submitted, setSubmitted] = useState(false);
	const form = useForm<CommentValues>({
		resolver: zodResolver(commentSchema),
		defaultValues: {
			postId,
			authorName: '',
			authorEmail: '',
			body: '',
			website: '',
		},
	});

	const onSubmit = form.handleSubmit(async (values) => {
		form.clearErrors('root');
		try {
			await submitComment({ data: values });
			setSubmitted(true);
			form.reset();
		} catch {
			form.setError('root', {
				message: 'Could not post your comment. Please try again.',
			});
		}
	});

	return (
		<section className='border-t border-border py-16 lg:py-20'>
			<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
				<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
					Join the conversation
				</p>
				<h2 className='mt-3 font-heading text-2xl font-semibold tracking-tight sm:text-3xl'>
					Comments{comments.length ? ` (${comments.length})` : ''}
				</h2>

				{comments.length ? (
					<div className='mt-8 space-y-4'>
						{comments.map((comment) => (
							<article
								key={comment.id}
								className='rounded-2xl border border-border bg-card p-5 sm:p-6'
							>
								<div className='flex flex-wrap items-baseline justify-between gap-2'>
									<p className='font-medium'>{comment.authorName}</p>
									<p
										suppressHydrationWarning
										className='text-xs text-muted-foreground'
									>
										{formatDistanceToNow(new Date(comment.createdAt), {
											addSuffix: true,
										})}
									</p>
								</div>
								<p className='mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground'>
									{comment.body}
								</p>
							</article>
						))}
					</div>
				) : (
					<p className='mt-6 flex items-center gap-2 text-sm text-muted-foreground'>
						<IconMessage className='size-4' aria-hidden />
						No comments yet. Start the conversation below.
					</p>
				)}

				<div className='mt-10 rounded-2xl border border-border bg-card p-5 sm:p-7'>
					<h3 className='font-heading text-lg font-semibold'>
						Leave a comment
					</h3>
					<p className='mt-1 text-sm text-muted-foreground'>
						Comments are reviewed before they appear. Your email is never
						published.
					</p>

					{submitted ? (
						<output className='mt-5 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm'>
							<IconChecks
								className='mt-0.5 size-4 shrink-0 text-primary'
								aria-hidden
							/>
							Thanks — your comment has been submitted for review.
						</output>
					) : (
						<form onSubmit={onSubmit} className='mt-6' noValidate>
							<FieldGroup>
								<div className='grid gap-5 sm:grid-cols-2'>
									<Field>
										<FieldLabel htmlFor='comment-name'>Name</FieldLabel>
										<Input
											id='comment-name'
											autoComplete='name'
											{...form.register('authorName')}
										/>
										<FieldError errors={[form.formState.errors.authorName]} />
									</Field>
									<Field>
										<FieldLabel htmlFor='comment-email'>Email</FieldLabel>
										<Input
											id='comment-email'
											type='email'
											autoComplete='email'
											{...form.register('authorEmail')}
										/>
										<FieldDescription>Not shown publicly.</FieldDescription>
										<FieldError errors={[form.formState.errors.authorEmail]} />
									</Field>
								</div>

								<Field>
									<FieldLabel htmlFor='comment-body'>Comment</FieldLabel>
									<Textarea
										id='comment-body'
										rows={5}
										placeholder='Share your thoughts…'
										{...form.register('body')}
									/>
									<FieldError errors={[form.formState.errors.body]} />
								</Field>

								{/* Honeypot — hidden from real visitors, checked server-side. */}
								<input
									type='text'
									tabIndex={-1}
									autoComplete='off'
									aria-hidden
									className='hidden'
									{...form.register('website')}
								/>

								<FieldError errors={[form.formState.errors.root]} />
								<Button type='submit' disabled={form.formState.isSubmitting}>
									{form.formState.isSubmitting
										? 'Submitting…'
										: 'Submit comment'}
								</Button>
							</FieldGroup>
						</form>
					)}
				</div>
			</div>
		</section>
	);
}
