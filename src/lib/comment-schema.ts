import { z } from 'zod';

/**
 * Shared by the public comment form and the server function so client and
 * server validation cannot drift. The `website` field is a honeypot: real
 * visitors never fill it, and the server rejects any value in it.
 */
export const commentSchema = z.object({
	postId: z.string().uuid(),
	authorName: z
		.string()
		.trim()
		.min(2, 'Enter your name')
		.max(80, 'Name is too long')
		.refine((value) => !/[\r\n]/.test(value), 'Enter a valid name'),
	authorEmail: z
		.email('Enter a valid email address')
		.max(200, 'Email is too long'),
	body: z
		.string()
		.trim()
		.min(10, 'Write at least 10 characters')
		.max(2000, 'Comment is too long'),
	website: z.string().max(0).optional(),
});

export type CommentValues = z.infer<typeof commentSchema>;
