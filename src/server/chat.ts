import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';
import { getRequestHeaders, getRequestIP } from '@tanstack/react-start/server';
import { z } from 'zod';
import {
	type ChatLanguage,
	detectChatLanguage,
	isAllowedChatHost,
} from '@/lib/chat';
import { getIndexVersion } from '@/server/chat-index';
import { findIntent } from '@/server/chat-intents';
import {
	buildChunks,
	buildIndex,
	type ChatIndex,
	type ChatReply,
	localFind,
	search,
	wasUnanswered,
} from '@/server/chat-search';
import { db } from '@/server/db';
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

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const MAX_FEEDBACK_PER_WINDOW = 30;
const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string, max = MAX_PER_WINDOW): boolean {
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
	if (bucket.count >= max) return true;
	bucket.count += 1;
	return false;
}

function requestIp(): string {
	return getRequestIP({ xForwardedFor: true }) ?? 'unknown';
}

function originAllowed(): boolean {
	const headers = getRequestHeaders();
	for (const header of ['origin', 'referer']) {
		const value = headers.get(header);
		if (!value) continue;
		try {
			if (!isAllowedChatHost(new URL(value).hostname)) return false;
		} catch {
			return false;
		}
	}
	return true;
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
		// Curated answers win for the handful of exact, common questions;
		// everything else falls through to weighted search over site content.
		const intent = findIntent(data.message, language);
		const chunks = intent ? [] : search(index, data.message);
		const reply = intent ?? localFind(chunks, language);
		const id = await logChatQuestion({
			question: data.message,
			answer: reply.answer,
			sources: reply.sources.map((source) => source.url),
			path: data.path,
			unanswered: wasUnanswered(!!intent, reply, chunks),
		});
		return { ...reply, id: id ?? undefined };
	});

type ChatLogInput = {
	question: string;
	answer: string;
	sources: string[];
	path?: string;
	unanswered?: boolean;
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
