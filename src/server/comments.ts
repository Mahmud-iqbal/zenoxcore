import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { commentSchema } from '@/lib/comment-schema';
import { db } from '@/server/db';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';
import { requireSession } from '@/server/session';

const postIdSchema = z.object({ postId: z.string().uuid() });
const idSchema = z.object({ id: z.string().uuid() });
const statusSchema = z.object({
	id: z.string().uuid(),
	status: z.enum(['pending', 'approved', 'rejected']),
});

const adminListSchema = z.object({
	page: z.number().int().min(1).max(500).default(1),
	status: z.enum(['pending', 'approved', 'rejected']).optional(),
	q: z.string().trim().max(100).optional(),
});

/** Public submit. Comments are stored as pending until a moderator approves. */
export const submitComment = createServerFn({ method: 'POST' })
	.validator((input: unknown) => commentSchema.parse(input))
	.handler(async ({ data }) => {
		if (!originAllowed()) throw new Error('Forbidden');
		if (data.website) throw new Error('Forbidden');
		if (rateLimited(`comment:${requestIp()}`, 3)) {
			throw new Error('Too many comments. Please try again later.');
		}

		const post = await db.post.findFirst({
			where: { id: data.postId, status: 'published' },
			select: { id: true },
		});
		if (!post) throw new Error('Article not found');

		await db.postComment.create({
			data: {
				postId: post.id,
				authorName: data.authorName,
				authorEmail: data.authorEmail.toLowerCase().trim(),
				body: data.body,
			},
		});

		return { ok: true };
	});

/** Only approved comments are ever sent to a public article page. */
export const listApprovedComments = createServerFn({ method: 'GET' })
	.validator((input: unknown) => postIdSchema.parse(input))
	.handler(async ({ data }) => {
		const comments = await db.postComment.findMany({
			where: { postId: data.postId, status: 'approved' },
			orderBy: { createdAt: 'asc' },
			select: { id: true, authorName: true, body: true, createdAt: true },
		});
		return comments.map((comment) => ({
			...comment,
			createdAt: comment.createdAt.toISOString(),
		}));
	});

/** Moderation queue for the dashboard. */
export const getCommentsPage = createServerFn({ method: 'GET' })
	.validator((input: unknown) => adminListSchema.parse(input ?? {}))
	.handler(async ({ data }) => {
		await requireSession();

		const q = data.q?.trim();
		const where = {
			...(data.status ? { status: data.status } : {}),
			...(q
				? {
						OR: [
							{ authorName: { contains: q, mode: 'insensitive' as const } },
							{ authorEmail: { contains: q, mode: 'insensitive' as const } },
							{ body: { contains: q, mode: 'insensitive' as const } },
						],
					}
				: {}),
		};

		const perPage = 20;
		const [total, rows] = await Promise.all([
			db.postComment.count({ where }),
			db.postComment.findMany({
				where,
				orderBy: { createdAt: 'desc' },
				skip: (data.page - 1) * perPage,
				take: perPage,
				select: {
					id: true,
					authorName: true,
					authorEmail: true,
					body: true,
					status: true,
					createdAt: true,
					post: { select: { title: true, slug: true } },
				},
			}),
		]);

		return {
			items: rows.map((row) => ({
				...row,
				createdAt: row.createdAt.toISOString(),
			})),
			total,
			page: data.page,
			perPage,
			totalPages: Math.max(1, Math.ceil(total / perPage)),
		};
	});

export const setCommentStatus = createServerFn({ method: 'POST' })
	.validator((input: unknown) => statusSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.postComment.update({
			where: { id: data.id },
			data: { status: data.status },
		});
		return { ok: true };
	});

export const deleteComment = createServerFn({ method: 'POST' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.postComment.delete({ where: { id: data.id } });
		return { ok: true };
	});
