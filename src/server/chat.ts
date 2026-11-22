import {
	createHash,
	createHmac,
	randomUUID,
	timingSafeEqual,
} from 'node:crypto';
import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';
import { z } from 'zod';
import { isAllowedChatHost } from '@/lib/chat';
import { getChatRuntimeConfig } from '@/server/chat-admin';
import { getIndexVersion } from '@/server/chat-index';
import { findIntent } from '@/server/chat-intents';
import {
	answerCacheKey,
	getCachedAnswer,
	getModelProviders,
} from '@/server/chat-model';
import {
	buildChunks,
	buildIndex,
	type ChatChunk,
	type ChatIndex,
	type ChatReply,
	contentTokens,
	excerptFromChunk,
	isNewChunk,
	labelFromChunk,
	localFind,
	normalize,
	search,
	searchScored,
	wasUnanswered,
} from '@/server/chat-search';
import { db } from '@/server/db';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';
import { requireSession } from '@/server/session';

export type { ChatChunk, ChatReply, ChatSource } from '@/server/chat-search';

type ChatAnswerResponse = ChatReply & {
	id?: string;
	fallback?: ChatReply;
	streamToken?: string;
};

const STREAM_TOKEN_TTL = 10 * 60 * 1000;
let signingSecret: string | undefined;

function streamSecret(): string {
	if (signingSecret) return signingSecret;
	const configured = process.env.BETTER_AUTH_SECRET?.trim();
	if (configured) {
		signingSecret = configured;
		return signingSecret;
	}
	if (process.env.NODE_ENV === 'production') {
		throw new Error('BETTER_AUTH_SECRET is required in production');
	}
	// Ephemeral per-process fallback keeps local development usable without
	// shipping a publicly known signing key. Tokens never survive a restart.
	signingSecret = randomUUID();
	console.warn(
		'[chat] BETTER_AUTH_SECRET is unset; stream tokens are process-local',
	);
	return signingSecret;
}

/** A stable fingerprint of the exact question a token was issued for. */
export function streamFingerprint(
	message: string,
	history?: { role: 'user' | 'assistant'; content: string }[],
): string {
	return createHash('sha256')
		.update(message)
		.update('\n')
		.update(JSON.stringify(history ?? []))
		.digest('hex');
}

/**
 * Signed, short-lived token binding a stream to one exact question. The id
 * alone was not enough: a valid token could replay against a different message
 * and overwrite another row's stored answer.
 */
export function streamToken(id: string, fingerprint: string): string {
	const payload = `${id}.${fingerprint}.${Date.now() + STREAM_TOKEN_TTL}`;
	const signature = createHmac('sha256', streamSecret())
		.update(payload)
		.digest('base64url');
	return `${Buffer.from(payload).toString('base64url')}.${signature}`;
}

export function streamTokenMatches(
	token: string,
	id: string,
	fingerprint: string,
): boolean {
	const [encoded, signature] = token.split('.');
	if (!encoded || !signature) return false;
	const payload = Buffer.from(encoded, 'base64url').toString();
	const parts = payload.split('.');
	if (parts.length !== 3) return false;
	const [tokenId, tokenFingerprint, expiresAt] = parts;
	if (tokenId !== id || tokenFingerprint !== fingerprint) return false;
	if (!/^\d+$/.test(expiresAt) || Date.now() > Number(expiresAt)) return false;
	const expected = createHmac('sha256', streamSecret())
		.update(payload)
		.digest();
	const actual = Buffer.from(signature, 'base64url');
	return expected.length === actual.length && timingSafeEqual(expected, actual);
}

type ModelLimits = { total: number; gemini: number; groq: number };

const utcDay = () => new Date().toISOString().slice(0, 10);
const startOfUtcDay = () => new Date(`${utcDay()}T00:00:00.000Z`);

/** Current counter values. An error or a stale day means "no calls left". */
async function getModelUsage(): Promise<{
	model: number;
	gemini: number;
	groq: number;
}> {
	try {
		const row = await db.chatSetting.findUnique({
			where: { id: 'singleton' },
			select: {
				usageDay: true,
				modelUsed: true,
				geminiUsed: true,
				groqUsed: true,
			},
		});
		if (!row || row.usageDay !== utcDay()) {
			return { model: 0, gemini: 0, groq: 0 };
		}
		return {
			model: row.modelUsed,
			gemini: row.geminiUsed,
			groq: row.groqUsed,
		};
	} catch {
		return { model: Number.POSITIVE_INFINITY, gemini: 0, groq: 0 };
	}
}

/**
 * Atomically consume one model call from the day's quota. A single conditional
 * UPDATE serializes concurrent requests and multiple instances; there is no
 * read-then-write window before the paid provider call.
 */
export const consumeModelBudget = createServerOnlyFn(
	async (provider: string, limits: ModelLimits): Promise<boolean> => {
		const day = utcDay();
		const isGemini = provider === 'gemini' ? 1 : 0;
		const isGroq = provider === 'groq' ? 1 : 0;
		try {
			const updated = await db.$executeRaw`
				UPDATE "chat_setting"
				SET "usageDay" = ${day},
				    "modelUsed" = CASE WHEN "usageDay" = ${day}
				                       THEN "modelUsed" + 1 ELSE 1 END,
				    "geminiUsed" = CASE WHEN ${isGemini}::int = 1
				                        THEN CASE WHEN "usageDay" = ${day}
				                                  THEN "geminiUsed" + 1 ELSE 1 END
				                        ELSE "geminiUsed" END,
				    "groqUsed" = CASE WHEN ${isGroq}::int = 1
				                      THEN CASE WHEN "usageDay" = ${day}
				                                THEN "groqUsed" + 1 ELSE 1 END
				                      ELSE "groqUsed" END
				WHERE "id" = 'singleton'
				  AND (CASE WHEN "usageDay" = ${day} THEN "modelUsed" ELSE 0 END) < ${limits.total}
				  AND (${isGemini}::int = 0 OR (CASE WHEN "usageDay" = ${day} THEN "geminiUsed" ELSE 0 END) < ${limits.gemini})
				  AND (${isGroq}::int = 0 OR (CASE WHEN "usageDay" = ${day} THEN "groqUsed" ELSE 0 END) < ${limits.groq})
			`;
			return updated === 1;
		} catch (error) {
			console.warn('[chat] could not reserve model budget', error);
			return false;
		}
	},
);

/** Give a slot back when a provider fails before producing an answer. */
export const refundModelBudget = createServerOnlyFn(
	async (provider: string): Promise<void> => {
		try {
			await db.$executeRaw`
				UPDATE "chat_setting"
				SET "modelUsed" = GREATEST("modelUsed" - 1, 0),
				    "geminiUsed" = GREATEST("geminiUsed" - ${provider === 'gemini' ? 1 : 0}, 0),
				    "groqUsed" = GREATEST("groqUsed" - ${provider === 'groq' ? 1 : 0}, 0)
				WHERE "id" = 'singleton' AND "usageDay" = ${utcDay()}
			`;
		} catch (error) {
			console.warn('[chat] could not refund model budget', error);
		}
	},
);

/** Calls today for one provider, e.g. "gemini" or "groq". */
export const providerCallsToday = createServerOnlyFn(
	async (provider: string): Promise<number> => {
		const usage = await getModelUsage();
		if (provider === 'gemini') return usage.gemini;
		if (provider === 'groq') return usage.groq;
		return usage.model;
	},
);

// Short enough that a publish is visible even on other instances, where the
// in-process invalidation token cannot reach.
const INDEX_TTL = 5 * 60 * 1000;
let cached: { index: ChatIndex; at: number; version: number } | null = null;
let inflight: Promise<ChatIndex> | null = null;

async function build(): Promise<ChatIndex> {
	// Dynamic import keeps the DB-backed SEO module out of the client bundle.
	const { getFullSeoPosts, renderLlmsFullTxt } = await import('@/server/seo');
	const reference = renderLlmsFullTxt(await getFullSeoPosts());
	// The generated reference covers services, work, FAQs and articles; the
	// data modules add home, about, stats, contact and legal content.
	return buildIndex(buildChunks(reference));
}

/**
 * Reuse the index for a few minutes, but rebuild immediately when the dashboard
 * publishes or edits a post (the version token changes).
 */
async function getIndex(): Promise<ChatIndex> {
	const version = getIndexVersion();
	if (
		cached &&
		cached.version === version &&
		Date.now() - cached.at < INDEX_TTL
	) {
		return cached.index;
	}
	if (!inflight) {
		inflight = build()
			.then((index) => {
				cached = { index, at: Date.now(), version };
				return index;
			})
			.finally(() => {
				inflight = null;
			});
	}
	return inflight;
}

const chatSchema = z.object({
	message: z.string().trim().min(1).max(500),
	path: z.string().max(300).optional(),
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

const feedbackSchema = z.object({
	id: z.string().uuid(),
	helpful: z.boolean(),
});

const MAX_FEEDBACK_PER_WINDOW = 30;

/**
 * True when none of the question's meaningful terms appear in the best
 * result's title — a far better "no good local answer" signal than raw BM25
 * scores, which are inflated by long articles.
 */
export function needsModel(question: string, chunks: ChatChunk[]): boolean {
	const title = normalize(chunks[0]?.title ?? '');
	if (!title) return true;
	const terms = contentTokens(question);
	if (terms.length === 0) return true;
	return !terms.some((term) => title.includes(term));
}

/** Export the cached index for the streaming endpoint (server-side only). */
export async function getChatIndex() {
	return getIndex();
}

const LEAD_TERMS: Record<string, string[]> = {
	sales: [
		'price',
		'pricing',
		'cost',
		'quote',
		'budget',
		'hire',
		'hiring',
		'project',
		'work together',
		'package',
		'how much',
	],
	careers: ['career', 'job', 'vacancy', 'recruit', 'join the team'],
	contact: ['contact', 'email', 'call', 'reach out', 'talk to', 'speak to'],
};

/** Classify a question so the dashboard can see buying / hiring demand. */
export function detectLeadKind(question: string): string | null {
	const text = question.toLowerCase();
	for (const [kind, terms] of Object.entries(LEAD_TERMS)) {
		if (terms.some((term) => text.includes(term))) return kind;
	}
	return null;
}

/** Answer a visitor question using only sections of this website. */
export const answerQuestion = createServerFn({ method: 'POST' })
	.validator((input: unknown) => chatSchema.parse(input))
	.handler(async ({ data }): Promise<ChatAnswerResponse> => {
		if (!originAllowed()) {
			return { answer: 'That request is not allowed.', sources: [] };
		}
		if (rateLimited(requestIp())) {
			return {
				answer:
					'Too many questions for now. Please try again in a few minutes.',
				sources: [],
			};
		}

		const index = await getIndex();
		let config: Awaited<ReturnType<typeof getChatRuntimeConfig>>;
		try {
			config = await getChatRuntimeConfig();
		} catch {
			config = {
				settings: {
					geminiEnabled: false,
					dailyModelLimit: 0,
					geminiDailyLimit: 0,
					groqDailyLimit: 0,
				},
				intents: [],
			};
		}
		// Curated answers (including dashboard overrides) win for exact common
		// questions; everything else falls through to weighted search.
		const intent = findIntent(data.message, config.intents);
		const canUseModel =
			getModelProviders().length > 0 && config.settings.geminiEnabled;
		let usedToday = 0;
		if (canUseModel) {
			// Advisory only — the stream endpoint reserves the slot atomically.
			usedToday = (await getModelUsage()).model;
		}
		const scored =
			!intent && canUseModel ? searchScored(index, data.message) : null;
		const chunks = intent
			? []
			: (scored?.chunks ?? search(index, data.message));
		let reply: ChatReply = intent ?? localFind(chunks);
		reply.source = intent ? 'intent' : 'local';

		// Free-tier quota is precious: only use the model for weak local matches,
		// reuse cached answers even when the budget is spent, and stream the
		// model answer so the visitor sees it word by word.
		if (scored && needsModel(data.message, scored.chunks)) {
			const cacheKey = answerCacheKey(data.message, data.history);
			const cached = getCachedAnswer(cacheKey);
			if (cached) {
				reply = cached;
			} else if (usedToday < config.settings.dailyModelLimit) {
				reply = {
					answer: '',
					sources: chunks.slice(0, 5).map((chunk) => ({
						url: chunk.source,
						label: labelFromChunk(chunk),
						excerpt: excerptFromChunk(chunk),
						isNew: isNewChunk(chunk),
					})),
					followUps: chunks.slice(5, 7).map((chunk) => chunk.title),
					source: 'model',
					stream: true,
				};
			}
		}

		const leadKind = detectLeadKind(data.message);
		const id = await logChatQuestion({
			question: data.message,
			answer: reply.answer,
			sources: reply.sources.map((source) => source.url),
			path: data.path,
			unanswered: wasUnanswered(!!intent, reply, chunks),
			source: reply.source ?? 'local',
			leadKind,
		});
		// Without a logged id the streaming endpoint cannot finalise the answer,
		// so fall back to the local result (also covers a temporarily down DB).
		if (reply.stream && !id) {
			reply = localFind(chunks);
			reply.leadKind = leadKind;
		}
		return {
			...reply,
			// The streaming placeholder has no answer of its own. Keep the local
			// result so the widget can recover if the model stream fails.
			...(reply.stream ? { fallback: localFind(chunks) } : {}),
			...(reply.stream && id
				? {
						streamToken: streamToken(
							id,
							streamFingerprint(data.message, data.history),
						),
					}
				: {}),
			leadKind,
			id: id ?? undefined,
		};
	});

type ChatLogInput = {
	question: string;
	answer: string;
	sources: string[];
	path?: string;
	unanswered?: boolean;
	source?: string;
	leadKind?: string | null;
};

/** Store a question for the dashboard. Never store IPs or personal details. */
export const logChatQuestion = createServerOnlyFn(
	async (entry: ChatLogInput): Promise<string | null> => {
		try {
			const row = await db.chatQuestion.create({
				data: {
					question: entry.question.slice(0, 500),
					answer: entry.answer.slice(0, 2000),
					sources: entry.sources.slice(0, 5),
					path: entry.path?.slice(0, 300) ?? null,
					unanswered: entry.unanswered ?? false,
					source: entry.source ?? 'local',
					leadKind: entry.leadKind ?? null,
				},
			});
			return row.id;
		} catch (error) {
			console.warn('[chat] could not log question', error);
			return null;
		}
	},
);

/** Visitor feedback on an answer. Public, but no personal data is stored. */
export const setChatQuestionFeedback = createServerFn({ method: 'POST' })
	.validator((input: unknown) => feedbackSchema.parse(input))
	.handler(async ({ data }): Promise<{ ok: boolean }> => {
		if (!originAllowed()) return { ok: false };
		if (rateLimited(`feedback:${requestIp()}`, MAX_FEEDBACK_PER_WINDOW)) {
			return { ok: false };
		}
		try {
			await db.chatQuestion.update({
				where: { id: data.id },
				data: { helpful: data.helpful },
			});
			return { ok: true };
		} catch (error) {
			console.warn('[chat] could not save feedback', error);
			return { ok: false };
		}
	});

const FALLBACK_SUGGESTIONS = [
	{
		label: 'What services do you offer?',
		query: 'What services do you offer?',
	},
	{ label: 'Show me your recent work', query: 'Show me your recent work' },
	{ label: 'Find an article about AI', query: 'Find an article about AI' },
	{ label: 'How can I contact you?', query: 'How can I contact you?' },
];

/** Recent published article titles, used as the chat's suggested questions. */
export const getChatSuggestions = createServerFn({ method: 'GET' }).handler(
	async (): Promise<{ label: string; query: string }[]> => {
		const posts = await db.post.findMany({
			where: { status: 'published' },
			orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
			take: 4,
			select: { title: true },
		});
		if (posts.length === 0) return FALLBACK_SUGGESTIONS;
		return posts.map((post) => ({
			label:
				post.title.length > 46
					? `${post.title.slice(0, 45).trimEnd()}…`
					: post.title,
			query: post.title,
		}));
	},
);

const clickSchema = z.object({
	id: z.string().uuid().optional(),
	url: z.string().url().max(500),
});

/** Record a visitor opening one of the pages suggested by the finder. */
export const trackChatClick = createServerFn({ method: 'POST' })
	.validator((input: unknown) => clickSchema.parse(input))
	.handler(async ({ data }): Promise<{ ok: boolean }> => {
		if (!originAllowed()) return { ok: false };
		if (rateLimited(`click:${requestIp()}`, 60)) return { ok: false };
		let host: string;
		try {
			host = new URL(data.url).hostname;
		} catch {
			return { ok: false };
		}
		if (!isAllowedChatHost(host)) return { ok: false };
		await db.chatClick.create({
			data: { questionId: data.id ?? null, url: data.url },
		});
		return { ok: true };
	});

/**
 * Re-check admin settings and atomically claim the reserved question row
 * before the stream endpoint spends model quota. The signed token binds both
 * the question id and the exact message/history it was issued for, and the
 * conditional UPDATE makes the reservation single-use.
 */
export const verifyStreamRequest = createServerOnlyFn(
	async (input: {
		id: string;
		token: string;
		fingerprint: string;
	}): Promise<{ ok: boolean; reason?: string }> => {
		if (!streamTokenMatches(input.token, input.id, input.fingerprint)) {
			return { ok: false, reason: 'Invalid stream token' };
		}
		let config: Awaited<ReturnType<typeof getChatRuntimeConfig>>;
		try {
			config = await getChatRuntimeConfig();
		} catch {
			return { ok: false, reason: 'Configuration unavailable' };
		}
		if (!config.settings.geminiEnabled) {
			return { ok: false, reason: 'Model answers are disabled' };
		}
		try {
			const claimed = await db.chatQuestion.updateMany({
				where: {
					id: input.id,
					source: 'model',
					answer: '',
					createdAt: { gte: startOfUtcDay() },
				},
				data: { source: 'model:claimed' },
			});
			if (claimed.count !== 1) {
				return { ok: false, reason: 'Question is not awaiting an answer' };
			}
		} catch (error) {
			console.warn('[chat] could not verify stream request', error);
			return { ok: false, reason: 'Verification failed' };
		}
		return { ok: true };
	},
);

/** Save the final streamed answer against its logged question. */
export const finalizeChatAnswer = createServerOnlyFn(
	async (input: {
		id: string;
		answer: string;
		sources: string[];
		provider?: string;
	}): Promise<void> => {
		try {
			await db.chatQuestion.update({
				where: { id: input.id },
				data: {
					answer: input.answer.slice(0, 2000),
					sources: input.sources.slice(0, 5),
					source: input.provider ? `model:${input.provider}` : 'model',
					unanswered: false,
				},
			});
		} catch (error) {
			console.warn('[chat] could not finalize streamed answer', error);
		}
	},
);

/** All logged assistant questions, newest first. Dashboard use only. */
export const getChatQuestions = createServerFn({ method: 'GET' }).handler(
	async () => {
		await requireSession();
		return db.chatQuestion.findMany({
			orderBy: { createdAt: 'desc' },
			take: 200,
		});
	},
);
