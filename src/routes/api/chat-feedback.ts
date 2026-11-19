import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { isAllowedChatHost } from '@/lib/chat';
import { setChatQuestionFeedback } from '@/server/chat';

const feedbackSchema = z.object({
	id: z.string().uuid(),
	helpful: z.boolean(),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
	const now = Date.now();
	const bucket = buckets.get(key);
	if (!bucket || bucket.resetAt <= now) {
		buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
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

export const Route = createFileRoute('/api/chat-feedback')({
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
				if (rateLimited(ip)) return json({ error: 'Slow down.' }, 429);

				let input: z.infer<typeof feedbackSchema>;
				try {
					input = feedbackSchema.parse(await request.json());
				} catch {
					return json({ error: 'Invalid request.' }, 400);
				}

				await setChatQuestionFeedback(input.id, input.helpful);
				return json({ ok: true });
			},
		},
	},
});
