import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import {
	type ChatLanguage,
	detectChatLanguage,
	isAllowedChatHost,
} from '@/lib/chat';
import { answerQuestion, logChatQuestion } from '@/server/chat';

const chatSchema = z.object({
	message: z.string().trim().min(1).max(500),
	path: z.string().max(300).optional(),
	language: z.enum(['en', 'bn']).optional(),
	history: z
		.array(
			z.object({
				role: z.enum(['user', 'assistant']),
				content: z.string().max(1000),
			}),
		)
		.max(6)
		.optional(),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
	const now = Date.now();
	const bucket = buckets.get(key);
	if (!bucket || bucket.resetAt <= now) {
		buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
		if (buckets.size > 5000) {
			for (const [id, value] of buckets) {
				if (value.resetAt <= now) buckets.delete(id);
			}
		}
		return false;
	}
	if (bucket.count >= MAX_PER_WINDOW) return true;
	bucket.count += 1;
	return false;
}

function json(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'content-type': 'application/json; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}

export const Route = createFileRoute('/api/chat')({
	server: {
		handlers: {
			POST: async ({ request }: { request: Request }) => {
				for (const header of ['origin', 'referer']) {
					const value = request.headers.get(header);
					if (!value) continue;
					let host: string;
					try {
						host = new URL(value).hostname;
					} catch {
						return json({ error: 'Forbidden.' }, 403);
					}
					if (!isAllowedChatHost(host)) {
						return json({ error: 'Forbidden.' }, 403);
					}
				}

				const ip =
					request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
					request.headers.get('x-real-ip') ??
					'unknown';
				if (rateLimited(ip)) {
					return json(
						{
							error:
								'Too many questions for now. Please try again in a few minutes.',
						},
						429,
					);
				}

				let input: z.infer<typeof chatSchema>;
				try {
					input = chatSchema.parse(await request.json());
				} catch {
					return json({ error: 'Invalid request.' }, 400);
				}

				try {
					const language: ChatLanguage =
						input.language ?? detectChatLanguage(input.message);
					const reply = await answerQuestion(
						input.message,
						input.history ?? [],
						language,
					);
					const id = await logChatQuestion({
						question: input.message,
						answer: reply.answer,
						sources: reply.sources.map((source) => source.url),
						path: input.path,
						unanswered: reply.unanswered,
					});
					return json({ ...reply, id });
				} catch {
					return json({
						answer:
							"Sorry, I couldn't answer that right now. Please try again in a moment.",
						sources: [],
					});
				}
			},
		},
	},
});
