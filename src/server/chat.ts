import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';
import { getRequestHeaders, getRequestIP } from '@tanstack/react-start/server';
import { z } from 'zod';
import { isAllowedChatHost } from '@/lib/chat';
import { getIndexVersion } from '@/server/chat-index';
import { findIntent } from '@/server/chat-intents';
import {
	buildChunks,
	buildIndex,
	type ChatIndex,
	type ChatReply,
	localFind,
	search,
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
 * Reuse the index for an hour, but rebuild immediately when the dashboard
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

/** Answer a visitor question using only sections of this website. */
export const answerQuestion = createServerFn({ method: 'POST' })
	.validator((input: unknown) => chatSchema.parse(input))
	.handler(async ({ data }): Promise<ChatReply> => {
		const headers = getRequestHeaders();
		for (const header of ['origin', 'referer']) {
			const value = headers.get(header);
			if (!value) continue;
			let host: string;
			try {
				host = new URL(value).hostname;
			} catch {
				return { answer: 'That request is not allowed.', sources: [] };
			}
			if (!isAllowedChatHost(host)) {
				return { answer: 'That request is not allowed.', sources: [] };
			}
		}

		const ip = getRequestIP({ xForwardedFor: true }) ?? 'unknown';
		if (rateLimited(ip)) {
			return {
				answer:
					'Too many questions for now. Please try again in a few minutes.',
				sources: [],
			};
		}

		const index = await getIndex();
		// Curated answers win for the handful of exact, common questions;
		// everything else falls through to weighted search over site content.
		const intent = findIntent(data.message);
		const chunks = intent ? [] : search(index, data.message);
		const reply = intent ?? localFind(chunks);
		await logChatQuestion({
			question: data.message,
			answer: reply.answer,
			sources: reply.sources.map((source) => source.url),
			path: data.path,
			unanswered: !intent && chunks.length === 0,
		});
		return reply;
	});

type ChatLogInput = {
	question: string;
	answer: string;
	sources: string[];
	path?: string;
	unanswered: boolean;
};

/** Store a question for the dashboard. Never store IPs or personal details. */
export const logChatQuestion = createServerOnlyFn(
	async (entry: ChatLogInput): Promise<void> => {
		try {
			await db.chatQuestion.create({
				data: {
					question: entry.question.slice(0, 500),
					answer: entry.answer.slice(0, 2000),
					sources: entry.sources.slice(0, 5),
					path: entry.path?.slice(0, 300) ?? null,
					unanswered: entry.unanswered,
				},
			});
		} catch (error) {
			console.warn('[chat] could not log question', error);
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
