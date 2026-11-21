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

export type ModelProvider = {
	/** Stable id stored in the dashboard, e.g. "gemini" or "groq". */
	name: string;
	/** Human-readable label. */
	label: string;
	key: string;
	baseUrl: string;
	model: string;
};

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const OPENAI_BASE_URL = 'https://api.openai.com/v1';
const GROQ_DEFAULT_MODEL = 'openai/gpt-oss-120b';

function configured(name: string, fallback = ''): string | null {
	const value = process.env[name]?.trim();
	return value || fallback || null;
}

/**
 * Every usable provider, in failover order. The default chain is Gemini then
 * Groq; AI_PROVIDER_ORDER lets you reorder it (e.g. "groq,gemini"). Each
 * provider needs only a key — base URL and model have sensible defaults.
 */
export function getModelProviders(): ModelProvider[] {
	const definitions: Record<string, ModelProvider | null> = {
		gemini: (() => {
			const key =
				configured('GEMINI_API_KEY', '') ?? configured('AI_API_KEY', '');
			if (!key) return null;
			return {
				name: 'gemini',
				label: 'Gemini',
				key,
				baseUrl: (
					configured('AI_BASE_URL', DEFAULT_BASE_URL) ?? DEFAULT_BASE_URL
				).replace(/\/$/, ''),
				model:
					configured('GEMINI_MODEL', '') ??
					configured('AI_MODEL', '') ??
					DEFAULT_MODEL,
			};
		})(),
		groq: (() => {
			const key = configured('GROQ_API_KEY', '');
			if (!key) return null;
			return {
				name: 'groq',
				label: 'Groq',
				key,
				baseUrl: (
					configured('GROQ_BASE_URL', GROQ_BASE_URL) ?? GROQ_BASE_URL
				).replace(/\/$/, ''),
				model: configured('GROQ_MODEL', '') ?? GROQ_DEFAULT_MODEL,
			};
		})(),
		openai: (() => {
			const key = configured('OPENAI_API_KEY', '');
			if (!key) return null;
			return {
				name: 'openai',
				label: 'OpenAI',
				key,
				baseUrl: (
					configured('OPENAI_BASE_URL', OPENAI_BASE_URL) ?? OPENAI_BASE_URL
				).replace(/\/$/, ''),
				model: configured('OPENAI_MODEL', '') ?? 'gpt-4.1-mini',
			};
		})(),
	};

	// Generic slots make future providers possible without code changes.
	for (let index = 1; index <= 3; index += 1) {
		const key = configured(`AI_${index}_KEY`, '');
		if (!key) continue;
		const name = configured(`AI_${index}_NAME`, '') ?? `provider-${index}`;
		definitions[name] = {
			name,
			label: configured(`AI_${index}_LABEL`, '') ?? name,
			key,
			baseUrl: (
				configured(`AI_${index}_BASE_URL`, '') ?? OPENAI_BASE_URL
			).replace(/\/$/, ''),
			model: configured(`AI_${index}_MODEL`, '') ?? 'gpt-4.1-mini',
		};
	}

	const order = (process.env.AI_PROVIDER_ORDER ?? '')
		.split(',')
		.map((item) => item.trim())
		.filter(Boolean);
	const names = [...new Set([...order, ...Object.keys(definitions)])];
	return names
		.map((name) => definitions[name])
		.filter((provider): provider is ModelProvider => provider !== null);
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
	name: string;
	label: string;
	body: Record<string, unknown>;
};

/** Shared request builder for normal and streaming answers. */
export function modelRequest(
	question: string,
	chunks: ChatChunk[],
	stream = false,
	provider?: ModelProvider,
): ModelRequest | null {
	const chosen = provider ?? getModelProviders()[0];
	if (!chosen) return null;
	return {
		url: `${chosen.baseUrl.replace(/\/$/, '')}/chat/completions`,
		key: chosen.key,
		name: chosen.name,
		label: chosen.label,
		body: {
			model: chosen.model,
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
