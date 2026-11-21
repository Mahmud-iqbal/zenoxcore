import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import {
	answerCacheKey,
	modelRequest,
	parseModelReply,
	setCachedAnswer,
} from '@/server/chat-model';
import { search } from '@/server/chat-search';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';

const streamSchema = z.object({
	id: z.string().uuid(),
	token: z.string().min(1),
	message: z.string().trim().min(1).max(500),
});

function sse(payload: unknown): Uint8Array {
	return new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`);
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
					needsModel,
					finalizeChatAnswer,
					verifyStreamRequest,
				} = await import('@/server/chat');
				const verified = await verifyStreamRequest({
					id: input.id,
					token: input.token,
				});
				if (!verified.ok) {
					return new Response(verified.reason ?? 'Forbidden', {
						status: 403,
					});
				}
				const index = await getChatIndex();
				const chunks = search(index, input.message);
				if (!needsModel(input.message, chunks)) {
					return new Response('Local answer is sufficient', { status: 400 });
				}
				const model = modelRequest(input.message, chunks, true);
				if (!model) return new Response('Model unavailable', { status: 503 });

				const upstream = await fetch(model.url, {
					method: 'POST',
					headers: {
						'content-type': 'application/json',
						authorization: `Bearer ${model.key}`,
					},
					body: JSON.stringify(model.body),
				});
				if (!upstream.ok || !upstream.body) {
					return new Response('Model request failed', { status: 502 });
				}

				const reader = upstream.body.getReader();
				const decoder = new TextDecoder();
				let buffer = '';
				let full = '';

				const stream = new ReadableStream<Uint8Array>({
					async pull(controller) {
						try {
							const { done, value } = await reader.read();
							if (done) {
								const parsed = parseModelReply(full, chunks);
								await finalizeChatAnswer({
									id: input.id,
									answer: parsed.answer,
									sources: parsed.sources.map((source) => source.url),
								});
								setCachedAnswer(answerCacheKey(input.message), parsed);
								controller.enqueue(
									sse({
										type: 'done',
										sources: parsed.sources,
										followUps: parsed.followUps,
									}),
								);
								controller.close();
								return;
							}

							buffer += decoder.decode(value, { stream: true });
							let end = buffer.indexOf('\n\n');
							while (end >= 0) {
								const frame = buffer.slice(0, end);
								buffer = buffer.slice(end + 2);
								for (const line of frame.split('\n')) {
									if (!line.startsWith('data: ')) continue;
									const payload = line.slice(6);
									if (!payload || payload === '[DONE]') continue;
									try {
										const json = JSON.parse(payload) as {
											choices?: { delta?: { content?: string } }[];
										};
										const delta = json.choices?.[0]?.delta?.content ?? '';
										if (delta) {
											full += delta;
											controller.enqueue(sse({ type: 'delta', text: delta }));
										}
									} catch {
										// Ignore malformed upstream frames.
									}
								}
								end = buffer.indexOf('\n\n');
							}
						} catch (error) {
							console.warn('[chat] stream failed', error);
							controller.close();
						}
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
