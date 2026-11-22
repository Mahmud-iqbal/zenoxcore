import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { ChatIntentOverride } from '@/server/chat-intents';

type Settings = {
	geminiEnabled: boolean;
	disabledProviders: string[];
	dailyModelLimit: number;
	geminiDailyLimit: number;
	groqDailyLimit: number;
};
type RuntimeConfig = { settings: Settings; intents: ChatIntentOverride[] };

const CONFIG_TTL = 60 * 1000;
let cached: { config: RuntimeConfig; at: number } | null = null;

function toOverride(row: {
	name: string;
	triggers: string[];
	answer: string;
	sources: string[];
	enabled: boolean;
}): ChatIntentOverride {
	return {
		name: row.name,
		triggers: row.triggers,
		answer: row.answer,
		sources: row.sources,
		enabled: row.enabled,
	};
}

/** Cached for a minute so the public answer path does not hit the DB twice. */
export async function getChatRuntimeConfig(): Promise<RuntimeConfig> {
	if (cached && Date.now() - cached.at < CONFIG_TTL) return cached.config;
	const { db } = await import('@/server/db');
	const [setting, intents] = await Promise.all([
		db.chatSetting.findUnique({ where: { id: 'singleton' } }),
		db.chatIntent.findMany({ where: { enabled: true } }),
	]);
	const config: RuntimeConfig = {
		settings: {
			geminiEnabled: setting?.geminiEnabled ?? true,
			disabledProviders: setting?.disabledProviders ?? [],
			dailyModelLimit: setting?.dailyModelLimit ?? 20,
			geminiDailyLimit: setting?.geminiDailyLimit ?? 15,
			groqDailyLimit: setting?.groqDailyLimit ?? 15,
		},
		intents: intents.map(toOverride),
	};
	cached = { config, at: Date.now() };
	return config;
}

export function invalidateChatConfig(): void {
	cached = null;
}

const intentSchema = z.object({
	name: z.string().trim().min(1).max(80),
	triggers: z.array(z.string().trim().min(1).max(120)).min(1).max(30),
	answer: z.string().trim().min(1).max(1000),
	sources: z.array(z.string().trim().min(1).max(200)).max(5),
	enabled: z.boolean(),
});

export const getChatAdminData = createServerFn({ method: 'GET' }).handler(
	async () => {
		const { db } = await import('@/server/db');
		const { requireSession } = await import('@/server/session');
		await requireSession();
		const [setting, intents, questions, clicks] = await Promise.all([
			db.chatSetting.findUnique({ where: { id: 'singleton' } }),
			db.chatIntent.findMany({ orderBy: { name: 'asc' } }),
			db.chatQuestion.findMany({
				orderBy: { createdAt: 'desc' },
				take: 200,
			}),
			db.chatClick.findMany({
				orderBy: { createdAt: 'desc' },
				take: 500,
				select: { url: true, createdAt: true },
			}),
		]);
		return {
			settings: {
				geminiEnabled: setting?.geminiEnabled ?? true,
				disabledProviders: setting?.disabledProviders ?? [],
				dailyModelLimit: setting?.dailyModelLimit ?? 20,
				geminiDailyLimit: setting?.geminiDailyLimit ?? 15,
				groqDailyLimit: setting?.groqDailyLimit ?? 15,
			},
			intents: intents.map(toOverride),
			questions: questions.map((row) => ({
				id: row.id,
				question: row.question,
				answer: row.answer,
				source: row.source,
				helpful: row.helpful,
				unanswered: row.unanswered,
				leadKind: row.leadKind,
				createdAt: row.createdAt.toISOString(),
			})),
			clicks: clicks.map((row) => ({
				url: row.url,
				createdAt: row.createdAt.toISOString(),
			})),
		};
	},
);

export const saveChatIntent = createServerFn({ method: 'POST' })
	.validator((input: unknown) => intentSchema.parse(input))
	.handler(async ({ data }) => {
		const { db } = await import('@/server/db');
		const { requireSession } = await import('@/server/session');
		await requireSession();
		await db.chatIntent.upsert({
			where: { name: data.name },
			create: data,
			update: data,
		});
		invalidateChatConfig();
		return { ok: true };
	});

export const deleteChatIntent = createServerFn({ method: 'POST' })
	.validator((input: unknown) => z.object({ name: z.string() }).parse(input))
	.handler(async ({ data }) => {
		const { db } = await import('@/server/db');
		const { requireSession } = await import('@/server/session');
		await requireSession();
		await db.chatIntent.deleteMany({ where: { name: data.name } });
		invalidateChatConfig();
		return { ok: true };
	});

const settingsSchema = z.object({
	geminiEnabled: z.boolean(),
	disabledProviders: z.array(z.string().trim().min(1).max(40)).max(20),
	dailyModelLimit: z.number().int().min(0).max(1000),
	geminiDailyLimit: z.number().int().min(0).max(1000),
	groqDailyLimit: z.number().int().min(0).max(1000),
});

export const updateChatSettings = createServerFn({ method: 'POST' })
	.validator((input: unknown) => settingsSchema.parse(input))
	.handler(async ({ data }) => {
		const { db } = await import('@/server/db');
		const { requireSession } = await import('@/server/session');
		await requireSession();
		await db.chatSetting.upsert({
			where: { id: 'singleton' },
			create: { id: 'singleton', ...data },
			update: data,
		});
		invalidateChatConfig();
		return { ok: true };
	});
