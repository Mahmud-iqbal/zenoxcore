import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';
import { z } from 'zod';
import { type ChatLanguage, detectChatLanguage } from '@/lib/chat';
import { getChatRuntimeConfig } from '@/server/chat-admin';
import { getIndexVersion } from '@/server/chat-index';
import { findIntent } from '@/server/chat-intents';
import {
	answerCacheKey,
	answerWithModel,
	getCachedAnswer,
	setCachedAnswer,
} from '@/server/chat-model';
import {
	buildChunks,
	buildIndex,
	type ChatChunk,
	type ChatIndex,
	type ChatReply,
	contentTokens,
	expandTerms,
	localFind,
	normalize,
	search,
	searchScored,
	wasUnanswered,
} from '@/server/chat-search';
import { db } from '@/server/db';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';
import { getFullSeoPosts, renderLlmsFullTxt } from '@/server/seo';
import { requireSession } from '@/server/session';

export type { ChatChunk, ChatReply, ChatSource } from '@/server/chat-search';

// Short enough that a publish is visible even on other instances, where the
// in-process invalidation token cannot reach.
const INDEX_TTL = 5 * 60 * 1000;
let cached: { index: ChatIndex; at: number; version: number } | null = null;
let inflight: Promise<ChatIndex> | null = null;

async function build(): Promise<ChatIndex> {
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
	language: z.enum(['en', 'bn']).optional(),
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
function needsModel(question: string, chunks: ChatChunk[]): boolean {
	const title = normalize(chunks[0]?.title ?? '');
	if (!title) return true;
	const terms = [...expandTerms(contentTokens(question))];
	if (terms.length === 0) return true;
	return !terms.some((term) => title.includes(term));
}

/** Answer a visitor question using only sections of this website. */
export const answerQuestion = createServerFn({ method: 'POST' })
	.validator((input: unknown) => chatSchema.parse(input))
	.handler(async ({ data }): Promise<ChatReply & { id?: string }> => {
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

		const language: ChatLanguage =
			data.language ?? detectChatLanguage(data.message);
		const index = await getIndex();
		const config = await getChatRuntimeConfig();
		// Curated answers (including dashboard overrides) win for exact common
		// questions; everything else falls through to weighted search.
		const intent = findIntent(data.message, language, config.intents);
		const canUseModel =
			Boolean(process.env.GEMINI_API_KEY || process.env.AI_API_KEY) &&
			config.settings.geminiEnabled;
		let modelCallsToday = 0;
		if (canUseModel) {
			const startOfDay = new Date();
			startOfDay.setHours(0, 0, 0, 0);
			modelCallsToday = await db.chatQuestion.count({
				where: { source: 'model', createdAt: { gte: startOfDay } },
			});
		}
		const scored =
			!intent && canUseModel ? searchScored(index, data.message) : null;
		const chunks = intent
			? []
			: (scored?.chunks ?? search(index, data.message));
		let reply: ChatReply = intent ?? localFind(chunks, language);
		reply.source = intent ? 'intent' : 'local';

		// Free-tier quota is precious: only call the model for weak local matches,
		// reuse cached answers even when the budget is spent, and fall back to
		// local results on any error.
		if (scored && needsModel(data.message, scored.chunks)) {
			const cacheKey = answerCacheKey(data.message, language);
			const cached = getCachedAnswer(cacheKey);
			if (cached) {
				reply = cached;
			} else if (modelCallsToday < config.settings.dailyModelLimit) {
				const modelReply = await answerWithModel(
					data.message,
					language,
					chunks,
				);
				if (modelReply) {
					setCachedAnswer(cacheKey, modelReply);
					reply = modelReply;
				}
			}
		}

		const id = await logChatQuestion({
			question: data.message,
			answer: reply.answer,
			sources: reply.sources.map((source) => source.url),
			path: data.path,
			unanswered: wasUnanswered(!!intent, reply, chunks),
			source: reply.source ?? 'local',
		});
		return { ...reply, id: id ?? undefined };
	});

type ChatLogInput = {
	question: string;
	answer: string;
	sources: string[];
	path?: string;
	unanswered?: boolean;
	source?: string;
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
		labelBn: 'আপনাদের সেবা কী?',
		query: 'What services do you offer?',
	},
	{
		label: 'Show me your recent work',
		labelBn: 'সাম্প্রতিক কাজ দেখুন',
		query: 'Show me your recent work',
	},
	{
		label: 'Find an article about AI',
		labelBn: 'AI নিয়ে প্রবন্ধ খুঁজুন',
		query: 'Find an article about AI',
	},
	{
		label: 'How can I contact you?',
		labelBn: 'কীভাবে যোগাযোগ করব?',
		query: 'How can I contact you?',
	},
];

/** Recent published article titles, used as the chat's suggested questions. */
export const getChatSuggestions = createServerFn({ method: 'GET' }).handler(
	async (): Promise<{ label: string; labelBn: string; query: string }[]> => {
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
			labelBn: `প্রবন্ধ: ${post.title}`,
			query: post.title,
		}));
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
