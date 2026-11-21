import { site } from '@/lib/site';
import {
	type ChatAnswerSource,
	type ChatChunk,
	type ChatReply,
	type ChatSource,
	excerptFromChunk,
	isNewChunk,
	labelFromChunk,
	normalize,
} from '@/server/chat-search';

const DEFAULT_BASE_URL =
	'https://generativelanguage.googleapis.com/v1beta/openai/';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const CACHE_TTL = 24 * 60 * 60 * 1000;
const CACHE_LIMIT = 300;

type ModelConfig = { key: string; baseUrl: string; model: string };

function getModelConfig(): ModelConfig | null {
	const key = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
	if (!key) return null;
	return {
		key,
		baseUrl: (process.env.AI_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, ''),
		model: process.env.AI_MODEL ?? process.env.GEMINI_MODEL ?? DEFAULT_MODEL,
	};
}

export function answerCacheKey(question: string): string {
	return normalize(question);
}

const cache = new Map<string, { reply: ChatReply; at: number }>();

export function getCachedAnswer(key: string): ChatReply | null {
	const hit = cache.get(key);
	if (!hit || Date.now() - hit.at > CACHE_TTL) return null;
	return { ...hit.reply, source: 'cache' as ChatAnswerSource };
}

export function setCachedAnswer(key: string, reply: ChatReply): void {
	if (cache.size >= CACHE_LIMIT) {
		const oldest = [...cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
		if (oldest) cache.delete(oldest[0]);
	}
	cache.set(key, { reply, at: Date.now() });
}

function buildContext(chunks: ChatChunk[]): string {
	return chunks
		.slice(0, 6)
		.map((chunk) =>
			[
				`### ${chunk.title}`,
				`Source: ${chunk.source}`,
				chunk.text.slice(0, 3000),
			].join('\n'),
		)
		.join('\n\n');
}

function systemPrompt(context: string): string {
	return [
		`You are the ${site.name} website assistant. Answer ONLY from the CONTEXT below, which comes from ${site.url}.`,
		'Keep it friendly and under 100 words.',
		'Never invent prices, timelines or client names. If the context does not cover it, say it is not on the site.',
		'Only use full URLs that appear as Source lines in the CONTEXT.',
		'Cite inline with [1], [2] markers that match the order of the sources array. Never cite a number without a matching source.',
		'Return ONLY JSON: {"answer": "...", "sources": ["https://..."]}. No markdown fences.',
		'',
		'CONTEXT:',
		context,
	].join('\n');
}

export function parseModelReply(
	content: string,
	chunks: ChatChunk[],
): ChatReply {
	const clean = content
		.replace(/^```(?:json)?\s*/i, '')
		.replace(/\s*```$/, '')
		.trim();

	let answer = clean;
	let urls: string[] = [];
	try {
		const parsed = JSON.parse(clean) as {
			answer?: unknown;
			sources?: unknown;
		};
		if (typeof parsed.answer === 'string') answer = parsed.answer;
		if (Array.isArray(parsed.sources)) {
			urls = parsed.sources.filter(
				(item): item is string => typeof item === 'string',
			);
		}
	} catch {
		urls = clean.match(/https?:\/\/[^\s"')]+/g) ?? [];
	}

	const hosts = new Set([new URL(site.url).hostname]);
	hosts.add(new URL(site.url).hostname.replace(/^www\./, ''));
	const validUrls = [...new Set(urls)]
		.filter((url) => {
			try {
				return hosts.has(new URL(url).hostname);
			} catch {
				return false;
			}
		})
		.slice(0, 5);

	const sources: ChatSource[] = (
		validUrls.length > 0
			? validUrls
			: chunks.slice(0, 5).map((chunk) => chunk.source)
	).map((url) => {
		const match = chunks.find((chunk) => chunk.source === url);
		return {
			url,
			label: match ? labelFromChunk(match) : 'Open page',
			isNew: match ? isNewChunk(match) : false,
			excerpt: match ? excerptFromChunk(match) : undefined,
		};
	});

	// Some models ignore the [n] instruction. Guarantee at least one inline
	// citation so the widget can link the answer back to a real page.
	if (sources.length > 0 && !/\[\d+\]/.test(answer)) {
		answer = `${answer} [1]`;
	}

	const remaining = chunks.filter(
		(chunk) => !sources.some((source) => source.url === chunk.source),
	);
	const followUps = remaining.slice(0, 2).map((chunk) => chunk.title);

	return {
		answer,
		sources,
		followUps,
		source: 'model' as ChatAnswerSource,
	};
}

/**
 * Optional natural-language answer. Any failure (including quota exhaustion)
 * returns null so the caller can fall back to the free local result.
 */
export type ModelRequest = {
	url: string;
	key: string;
	body: Record<string, unknown>;
};

/** Shared request builder for normal and streaming answers. */
export function modelRequest(
	question: string,
	chunks: ChatChunk[],
	stream = false,
): ModelRequest | null {
	const config = getModelConfig();
	if (!config) return null;
	return {
		url: `${config.baseUrl}/chat/completions`,
		key: config.key,
		body: {
			model: config.model,
			max_tokens: 320,
			temperature: 0.2,
			...(stream ? { stream: true } : {}),
			messages: [
				{ role: 'system', content: systemPrompt(buildContext(chunks)) },
				{ role: 'user', content: question },
			],
		},
	};
}

export async function answerWithModel(
	question: string,
	chunks: ChatChunk[],
): Promise<ChatReply | null> {
	const request = modelRequest(question, chunks);
	if (!request) return null;

	try {
		const response = await fetch(request.url, {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				authorization: `Bearer ${request.key}`,
			},
			body: JSON.stringify(request.body),
		});

		if (!response.ok) {
			console.warn(`[chat] model request failed: ${response.status}`);
			return null;
		}
		const payload = (await response.json()) as {
			choices?: { message?: { content?: string } }[];
		};
		const content = payload.choices?.[0]?.message?.content?.trim();
		return content ? parseModelReply(content, chunks) : null;
	} catch (error) {
		console.warn('[chat] model unavailable, using local search', error);
		return null;
	}
}
