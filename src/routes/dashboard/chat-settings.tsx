import { IconDeviceFloppy, IconPlus, IconSettings } from '@tabler/icons-react';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from '@/components/ui/chart';
import {
	getChatAdminData,
	saveChatIntent,
	updateChatSettings,
} from '@/server/chat-admin';
import {
	type ChatIntentOverride,
	DEFAULT_INTENTS,
} from '@/server/chat-intents';

export const Route = createFileRoute('/dashboard/chat-settings')({
	loader: () => getChatAdminData(),
	component: ChatSettingsPage,
});

const activityConfig = {
	questions: { label: 'Questions', color: 'var(--primary)' },
	clicks: { label: 'Page clicks', color: 'var(--chart-1)' },
} satisfies ChartConfig;

type Draft = {
	name: string;
	triggers: string;
	answer: string;
	sources: string;
	enabled: boolean;
};

function emptyDraft(): Draft {
	return {
		name: '',
		triggers: '',
		answer: '',
		sources: '/contact',
		enabled: true,
	};
}

function toDraft(
	intent: ChatIntentOverride | (typeof DEFAULT_INTENTS)[number],
): Draft {
	return {
		name: intent.name,
		triggers: intent.triggers.join('\n'),
		answer: intent.answer,
		sources: intent.sources
			.map((source) => (typeof source === 'string' ? source : source.path))
			.join('\n'),
		enabled: intent.enabled,
	};
}

function ChatSettingsPage() {
	const data = Route.useLoaderData();
	const router = useRouter();
	const [saving, setSaving] = useState(false);
	const [geminiEnabled, setGeminiEnabled] = useState(
		data.settings.geminiEnabled,
	);
	const [geminiOn, setGeminiOn] = useState(
		!data.settings.disabledProviders.includes('gemini'),
	);
	const [groqOn, setGroqOn] = useState(
		!data.settings.disabledProviders.includes('groq'),
	);
	const [dailyLimit, setDailyLimit] = useState(
		String(data.settings.dailyModelLimit),
	);
	const [geminiLimit, setGeminiLimit] = useState(
		String(data.settings.geminiDailyLimit),
	);
	const [groqLimit, setGroqLimit] = useState(
		String(data.settings.groqDailyLimit),
	);
	const [draft, setDraft] = useState<Draft | null>(null);

	const intents = useMemo(() => {
		const overrides = new Map(data.intents.map((item) => [item.name, item]));
		return [
			...data.intents,
			...DEFAULT_INTENTS.filter((item) => !overrides.has(item.name)),
		];
	}, [data.intents]);

	const today = new Date().toDateString();
	const todays = data.questions.filter(
		(item) => new Date(item.createdAt).toDateString() === today,
	);
	const modelCalls = todays.filter((item) =>
		item.source?.startsWith('model'),
	).length;
	const providerUsage = Object.entries(
		data.questions.reduce<Record<string, number>>((counts, item) => {
			if (!item.source?.startsWith('model')) return counts;
			const name = item.source.slice(6) || 'model';
			counts[name] = (counts[name] ?? 0) + 1;
			return counts;
		}, {}),
	).sort((a, b) => b[1] - a[1]);
	const cacheHits = todays.filter((item) => item.source === 'cache').length;
	const helpful = data.questions.filter((item) => item.helpful === true);
	const clicksToday = data.clicks.filter(
		(item) => new Date(item.createdAt).toDateString() === today,
	).length;
	const leads = data.questions.filter((item) => item.leadKind).length;

	const days = Array.from({ length: 7 }, (_, index) => {
		const day = new Date();
		day.setDate(day.getDate() - (6 - index));
		const key = day.toDateString();
		return {
			label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
			questions: data.questions.filter(
				(item) => new Date(item.createdAt).toDateString() === key,
			).length,
			clicks: data.clicks.filter(
				(item) => new Date(item.createdAt).toDateString() === key,
			).length,
		};
	});
	const topPages = Object.entries(
		data.clicks.reduce<Record<string, number>>((counts, click) => {
			counts[click.url] = (counts[click.url] ?? 0) + 1;
			return counts;
		}, {}),
	)
		.sort((a, b) => b[1] - a[1])
		.slice(0, 5);

	const gaps = data.questions.filter((item) => item.unanswered).slice(0, 5);

	const saveSettings = async () => {
		setSaving(true);
		try {
			await updateChatSettings({
				data: {
					geminiEnabled,
					disabledProviders: [
						...(geminiOn ? [] : ['gemini']),
						...(groqOn ? [] : ['groq']),
					],
					dailyModelLimit: Number(dailyLimit) || 0,
					geminiDailyLimit: Number(geminiLimit) || 0,
					groqDailyLimit: Number(groqLimit) || 0,
				},
			});
			await router.invalidate();
		} finally {
			setSaving(false);
		}
	};

	const saveIntent = async () => {
		if (!draft?.name.trim()) return;
		setSaving(true);
		try {
			await saveChatIntent({
				data: {
					name: draft.name.trim(),
					triggers: draft.triggers
						.split('\n')
						.map((item) => item.trim())
						.filter(Boolean),
					answer: draft.answer,
					sources: draft.sources
						.split('\n')
						.map((item) => item.trim())
						.filter(Boolean),
					enabled: draft.enabled,
				},
			});
			setDraft(null);
			await router.invalidate();
		} finally {
			setSaving(false);
		}
	};

	const field =
		'w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40';

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-5xl'>
				<div className='flex items-center gap-3'>
					<span className='flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary'>
						<IconSettings className='size-5' aria-hidden />
					</span>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>
							Chat settings
						</h1>
						<p className='text-sm text-muted-foreground'>
							Control the finder's model budget and curated answers.
						</p>
					</div>
				</div>

				<div className='mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6'>
					{[
						['Questions', data.questions.length],
						['Model calls today', modelCalls],
						['Cached today', cacheHits],
						['Page clicks today', clicksToday],
						['Lead questions', leads],
						['Helpful votes', helpful.length],
					].map(([label, value]) => (
						<div
							key={String(label)}
							className='rounded-xl border border-border bg-card px-4 py-3'
						>
							<p className='text-xs text-muted-foreground'>{label}</p>
							<p className='mt-1 text-2xl font-semibold'>{String(value)}</p>
						</div>
					))}
				</div>

				<section className='mt-6 rounded-xl border border-border bg-card p-5'>
					<h2 className='font-heading text-lg font-semibold'>Last 7 days</h2>
					<p className='mt-1 text-sm text-muted-foreground'>
						Questions asked and pages opened from finder answers.
					</p>
					<div className='mt-5'>
						<ChartContainer config={activityConfig} className='h-56 w-full'>
							<BarChart data={days} accessibilityLayer>
								<CartesianGrid vertical={false} strokeDasharray='3 3' />
								<XAxis
									dataKey='label'
									tickLine={false}
									axisLine={false}
									tickMargin={8}
									fontSize={11}
								/>
								<ChartTooltip
									cursor={false}
									content={<ChartTooltipContent />}
								/>
								<ChartLegend content={<ChartLegendContent />} />
								<Bar
									dataKey='questions'
									fill='var(--primary)'
									radius={[4, 4, 0, 0]}
								/>
								<Bar
									dataKey='clicks'
									fill='var(--chart-1)'
									radius={[4, 4, 0, 0]}
								/>
							</BarChart>
						</ChartContainer>
					</div>

					<div className='mt-6 grid gap-5 sm:grid-cols-2'>
						<div>
							<h3 className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
								Most opened pages
							</h3>
							{topPages.length === 0 ? (
								<p className='mt-2 text-sm text-muted-foreground'>
									No clicks recorded yet.
								</p>
							) : (
								<ul className='mt-2 space-y-1'>
									{topPages.map(([url, count]) => (
										<li
											key={url}
											className='flex items-center justify-between gap-2 text-xs'
										>
											<a
												href={url}
												target='_blank'
												rel='noreferrer'
												className='truncate text-primary hover:underline'
											>
												{url.replace(/^https?:\/\/[^/]+/, '') || '/'}
											</a>
											<span className='text-muted-foreground'>{count}</span>
										</li>
									))}
								</ul>
							)}
						</div>
						<div>
							<h3 className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
								Content gaps
							</h3>
							{gaps.length === 0 ? (
								<p className='mt-2 text-sm text-muted-foreground'>
									No unanswered questions yet.
								</p>
							) : (
								<ul className='mt-2 space-y-1'>
									{gaps.map((item) => (
										<li key={item.id} className='truncate text-xs'>
											{item.question}
										</li>
									))}
								</ul>
							)}
						</div>
					</div>
					{providerUsage.length > 0 && (
						<div className='mt-5 border-t border-border pt-4'>
							<h3 className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
								Provider usage (all time)
							</h3>
							<div className='mt-2 flex flex-wrap gap-2'>
								{providerUsage.map(([name, count]) => (
									<Badge key={name} variant='outline' className='text-[11px]'>
										{name.replace(/^./, (c) => c.toUpperCase())}: {count}
									</Badge>
								))}
							</div>
						</div>
					)}
				</section>

				<section className='mt-6 rounded-xl border border-border bg-card p-5'>
					<h2 className='font-heading text-lg font-semibold'>Model answers</h2>
					<p className='mt-1 text-sm text-muted-foreground'>
						Providers are tried in your configured order (Gemini, then Groq by
						default). When one reaches its own daily limit or quota, the next
						provider answers automatically. Unverified answers are never cached,
						and local search is the final fallback.
					</p>
					<div className='mt-4 flex flex-wrap items-end gap-4'>
						<label className='flex items-center gap-2 text-sm'>
							<input
								type='checkbox'
								checked={geminiEnabled}
								onChange={(event) => setGeminiEnabled(event.target.checked)}
								className='size-4 accent-[var(--primary)]'
							/>
							Enable model answers
						</label>
						<label className='flex items-center gap-2 text-sm'>
							<input
								type='checkbox'
								checked={geminiOn}
								onChange={(event) => setGeminiOn(event.target.checked)}
								className='size-4 accent-[var(--primary)]'
							/>
							Gemini
						</label>
						<label className='flex items-center gap-2 text-sm'>
							<input
								type='checkbox'
								checked={groqOn}
								onChange={(event) => setGroqOn(event.target.checked)}
								className='size-4 accent-[var(--primary)]'
							/>
							Groq
						</label>
						<label className='flex flex-col gap-1 text-sm'>
							<span className='text-muted-foreground'>Total daily cap</span>
							<input
								type='number'
								min={0}
								max={1000}
								value={dailyLimit}
								onChange={(event) => setDailyLimit(event.target.value)}
								className={`${field} w-24`}
							/>
						</label>
						<label className='flex flex-col gap-1 text-sm'>
							<span className='text-muted-foreground'>Groq daily limit</span>
							<input
								type='number'
								min={0}
								max={1000}
								value={groqLimit}
								onChange={(event) => setGroqLimit(event.target.value)}
								className={`${field} w-24`}
							/>
						</label>
						<label className='flex flex-col gap-1 text-sm'>
							<span className='text-muted-foreground'>Gemini daily limit</span>
							<input
								type='number'
								min={0}
								max={1000}
								value={geminiLimit}
								onChange={(event) => setGeminiLimit(event.target.value)}
								className={`${field} w-24`}
							/>
						</label>
						<Button onClick={() => void saveSettings()} disabled={saving}>
							<IconDeviceFloppy className='size-4' aria-hidden />
							Save settings
						</Button>
					</div>
				</section>

				<section className='mt-6 rounded-xl border border-border bg-card p-5'>
					<div className='flex items-center justify-between gap-4'>
						<div>
							<h2 className='font-heading text-lg font-semibold'>
								Curated answers
							</h2>
							<p className='mt-1 text-sm text-muted-foreground'>
								Exact questions get a hand-written reply. Edits here replace the
								built-in answer instantly.
							</p>
						</div>
						<Button
							variant='outline'
							size='sm'
							onClick={() => setDraft(emptyDraft())}
						>
							<IconPlus className='size-4' aria-hidden />
							New
						</Button>
					</div>

					{draft && (
						<div className='mt-4 grid gap-3 rounded-lg border border-primary/30 bg-muted/40 p-4'>
							<label className='flex flex-col gap-1 text-sm'>
								Name (unique key)
								<input
									value={draft.name}
									onChange={(event) =>
										setDraft({ ...draft, name: event.target.value })
									}
									className={field}
								/>
							</label>
							<label className='flex flex-col gap-1 text-sm'>
								Triggers (one per line)
								<textarea
									rows={3}
									value={draft.triggers}
									onChange={(event) =>
										setDraft({ ...draft, triggers: event.target.value })
									}
									className={field}
								/>
							</label>
							<label className='flex flex-col gap-1 text-sm'>
								Answer
								<textarea
									rows={4}
									value={draft.answer}
									onChange={(event) =>
										setDraft({ ...draft, answer: event.target.value })
									}
									className={field}
								/>
							</label>
							<label className='flex flex-col gap-1 text-sm'>
								Source paths (one per line)
								<textarea
									rows={2}
									value={draft.sources}
									onChange={(event) =>
										setDraft({ ...draft, sources: event.target.value })
									}
									className={field}
								/>
							</label>
							<label className='flex items-center gap-2 text-sm'>
								<input
									type='checkbox'
									checked={draft.enabled}
									onChange={(event) =>
										setDraft({ ...draft, enabled: event.target.checked })
									}
									className='size-4 accent-[var(--primary)]'
								/>
								Enabled
							</label>
							<div className='flex gap-2'>
								<Button
									size='sm'
									onClick={() => void saveIntent()}
									disabled={saving || !draft.name.trim()}
								>
									Save answer
								</Button>
								<Button
									size='sm'
									variant='ghost'
									onClick={() => setDraft(null)}
								>
									Cancel
								</Button>
							</div>
						</div>
					)}

					<div className='mt-4 divide-y divide-border rounded-lg border border-border'>
						{intents.map((intent) => (
							<div
								key={intent.name}
								className='flex items-start gap-3 px-4 py-3'
							>
								<div className='min-w-0 flex-1'>
									<div className='flex flex-wrap items-center gap-2'>
										<p className='text-sm font-medium'>{intent.name}</p>
										<Badge variant='outline' className='text-[10px]'>
											{intent.enabled ? 'Enabled' : 'Disabled'}
										</Badge>
									</div>
									<p className='mt-1 truncate text-xs text-muted-foreground'>
										{intent.triggers.slice(0, 4).join(' · ')}
									</p>
								</div>
								<Button
									variant='ghost'
									size='sm'
									onClick={() => setDraft(toDraft(intent))}
								>
									Edit
								</Button>
							</div>
						))}
					</div>
				</section>
			</div>
		</main>
	);
}
