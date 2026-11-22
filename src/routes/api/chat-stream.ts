import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { getChatRuntimeConfig } from '@/server/chat-admin';
import type { ChatTurn } from '@/server/chat-model';
import {
	answerCacheKey,
	enabledProviders,
	modelRequest,
	parseModelReply,
	setCachedAnswer,
} from '@/server/chat-model';
import type { ChatReply } from '@/server/chat-search';
// Imported from its own server-only module so the chat widget's import of
// `@/server/chat` never pulls `node:crypto` into the browser bundle.
import { streamFingerprint } from '@/server/chat-token';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';

const streamSchema = z.object({
	id: z.string().uuid(),
	token: z.string().min(1),
	message: z.string().trim().min(1).max(500),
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

type Chunk = Parameters<typeof parseModelReply>[1][number];

function sse(payload: unknown): Uint8Array {
	return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
}

type ModelAnswer = { reply: ChatReply; name: string; label: string };

/**
 * Ask each configured provider in turn. A failure or quota error moves to the
 * next one; if all fail the caller falls back to the local answer.
 *
 * We buffer the completion instead of proxying the provider's own stream: it
 * makes failover deterministic (we know the answer succeeded before emitting
 * anything) and avoids runtime-specific streaming incompatibilities.
 */
type ModelLimits = { total: number; gemini: number; groq: number };

async function fetchModelAnswer(
	question: string,
	chunks: Chunk[],
	history: ChatTurn[],
	limits: ModelLimits,
	disabled: string[],
): Promise<ModelAnswer | null> {
	// Dynamic import keeps Prisma out of the client bundle.
	const { consumeModelBudget, refundModelBudget } = await import(
		'@/server/chat'
	);

	for (const provider of enabledProviders(disabled)) {
		const request = modelRequest(question, chunks, false, provider, history);
		if (!request) continue;
		// Reserve the slot atomically *before* the paid call. Counting finalized
		// rows first was a TOCTOU race that let concurrent streams spend quota
		// well past the daily cap.
		if (!(await consumeModelBudget(request.name, limits))) {
			console.warn(`[chat] provider ${request.name} daily limit reached`);
			continue;
		}
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 25_000);
		try {
			const response = await fetch(request.url, {
				method: 'POST',
				headers: {
					'content-type': 'application/json',
					authorization: `Bearer ${request.key}`,
				},
				body: JSON.stringify(request.body),
				signal: controller.signal,
			});
			clearTimeout(timer);
			if (!response.ok) {
				console.warn(
					`[chat] provider ${request.name} failed with ${response.status}; trying next`,
				);
				await refundModelBudget(request.name);
				continue;
			}
			const payload = (await response.json()) as {
				choices?: { message?: { content?: string } }[];
			};
			const content = payload.choices?.[0]?.message?.content?.trim();
			if (!content) {
				console.warn(`[chat] provider ${request.name} returned no answer`);
				await refundModelBudget(request.name);
				continue;
			}
			const reply = parseModelReply(content, chunks);
			reply.provider = request.name;
			return { reply, name: request.name, label: request.label };
		} catch (error) {
			clearTimeout(timer);
			console.warn(`[chat] provider ${request.name} unavailable`, error);
			await refundModelBudget(request.name);
		}
	}
	return null;
}

/** Split text into small pieces so the widget still renders progressively. */
function pieces(text: string, size = 28): string[] {
	return text.match(new RegExp(`[\\s\\S]{1,${size}}`, 'g')) ?? [];
}

export const Route = createFileRoute('/api/chat-stream')({
	server: {
		handlers: {
			POST: async ({ request }: { request: Request }) => {
				if (!originAllowed()) {
					return new Response('Forbidden', { status: 403 });
				}
				if (rateLimited(`stream:${requestIp()}`, 8)) {
					return new Response('Too many requests', { status: 429 });
				}

				let input: z.infer<typeof streamSchema>;
				try {
					input = streamSchema.parse(await request.json());
				} catch {
					return new Response('Invalid request', { status: 400 });
				}

				// Dynamic import keeps Prisma and the index out of the client bundle.
				const {
					getChatIndex,
					getModelChunks,
					releaseChatReservation,
					finalizeChatAnswer,
					verifyStreamRequest,
				} = await import('@/server/chat');
				const fingerprint = streamFingerprint(input.message, input.history);
				const verified = await verifyStreamRequest({
					id: input.id,
					token: input.token,
					fingerprint,
				});
				if (!verified.ok) {
					return new Response(verified.reason ?? 'Forbidden', {
						status: 403,
					});
				}
				// Reuse the exact context chosen by answerQuestion — re-ranking here
				// could disagree with the reservation decision and waste the slot.
				const index = await getChatIndex();
				const chunks = getModelChunks(index, verified.sources ?? []);
				const settings = (await getChatRuntimeConfig()).settings;
				const answer = await fetchModelAnswer(
					input.message,
					chunks,
					input.history ?? [],
					{
						total: settings.dailyModelLimit,
						gemini: settings.geminiDailyLimit,
						groq: settings.groqDailyLimit,
					},
					settings.disabledProviders,
				);
				if (!answer) {
					await releaseChatReservation(input.id);
					return new Response('All model providers unavailable', {
						status: 502,
					});
				}

				await finalizeChatAnswer({
					id: input.id,
					answer: answer.reply.answer,
					sources: answer.reply.sources.map((source) => source.url),
					provider: answer.name,
					unverified: answer.reply.unverified,
				});
				// Never cache an answer whose citations had to be repaired — a
				// poisoned answer must not be served to later visitors for 24h.
				if (!answer.reply.unverified) {
					setCachedAnswer(
						answerCacheKey(input.message, input.history),
						answer.reply,
					);
				}

				const stream = new ReadableStream<Uint8Array>({
					start(controller) {
						for (const piece of pieces(answer.reply.answer)) {
							controller.enqueue(sse({ type: 'delta', text: piece }));
						}
						controller.enqueue(
							sse({
								type: 'done',
								sources: answer.reply.sources,
								followUps: answer.reply.followUps,
								provider: answer.label,
							}),
						);
						controller.close();
					},
				});

				return new Response(stream, {
					headers: {
						'content-type': 'text/event-stream; charset=utf-8',
						'cache-control': 'no-cache, no-transform',
						connection: 'keep-alive',
					},
				});
			},
		},
	},
});
