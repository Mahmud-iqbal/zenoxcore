import {
	IconAlertTriangle,
	IconCircleCheck,
	IconCircleX,
	IconSparkles,
} from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import {
	calculateSeoScore,
	type ScoreGroupKey,
	type ScoreInput,
	type SeoCheck,
} from '@/components/pages/blog/seo-score';

const JUMP_TARGETS: Record<string, string> = {
	'title-length': 'field-title',
	'meta-title': 'field-meta-title',
	'meta-description': 'field-meta-description',
	'focus-keyword': 'field-focus-keyword',
	'keyword-placement': 'field-meta-title',
	'keyword-intro': 'field-body',
	slug: 'field-slug',
	'body-length': 'field-body',
	headings: 'field-body',
	'image-alt': 'field-cover-image',
	'short-answer': 'field-short-answer',
	takeaways: 'field-key-takeaways',
	'faq-count': 'field-faqs',
	'faq-format': 'field-faqs',
	speakable: 'field-speakable',
	author: 'field-author-role',
	'author-credentials': 'field-author-credentials',
	review: 'field-reviewed-by',
	sources: 'field-sources',
	'source-diversity': 'field-sources',
	tags: 'field-tags',
};

const TABS: { key: ScoreGroupKey; label: string }[] = [
	{ key: 'seo', label: 'SEO' },
	{ key: 'aeo', label: 'AEO' },
	{ key: 'geo', label: 'GEO' },
];

function StatusIcon({ status }: { status: SeoCheck['status'] }) {
	if (status === 'good')
		return (
			<IconCircleCheck
				className='size-4 shrink-0 text-emerald-500'
				aria-hidden
			/>
		);
	if (status === 'warning')
		return (
			<IconAlertTriangle
				className='size-4 shrink-0 text-amber-500'
				aria-hidden
			/>
		);
	return (
		<IconCircleX className='size-4 shrink-0 text-destructive' aria-hidden />
	);
}

function scoreColor(score: number) {
	if (score >= 70) return '#10b981';
	if (score >= 40) return '#f59e0b';
	return '#ef4444';
}

export function SeoScorePanel({ values }: { values: ScoreInput }) {
	const result = useMemo(() => calculateSeoScore(values), [values]);
	const [tab, setTab] = useState<ScoreGroupKey>('seo');
	const group =
		result.groups.find((item) => item.key === tab) ?? result.groups[0];
	const suggestions = [...result.problems, ...result.improvements].sort(
		(a, b) => b.maxPoints - b.points - (a.maxPoints - a.points),
	);

	const jump = (id: string) => {
		const target = JUMP_TARGETS[id];
		if (!target) return;
		document.getElementById(target)?.scrollIntoView({
			behavior: 'smooth',
			block: 'center',
		});
	};

	return (
		<div className='rounded-xl border border-border bg-card'>
			<div className='flex flex-col items-center border-b border-border px-5 py-6 text-center'>
				<div
					className='flex size-24 items-center justify-center rounded-full'
					style={{
						background: `conic-gradient(${scoreColor(result.score)} ${result.score}%, var(--muted) 0)`,
					}}
				>
					<div className='flex size-20 flex-col items-center justify-center rounded-full bg-card'>
						<span className='font-heading text-2xl font-semibold'>
							{result.score}
						</span>
						<span className='text-[10px] uppercase tracking-wider text-muted-foreground'>
							/ 100
						</span>
					</div>
				</div>
				<p className='mt-3 text-sm font-medium'>
					{result.grade === 'good'
						? 'Well optimised'
						: result.grade === 'ok'
							? 'Needs improvement'
							: 'Needs work'}
				</p>
				<p className='mt-1 text-xs text-muted-foreground'>
					{result.passed} passed · {result.improvements.length} to improve ·{' '}
					{result.problems.length} missing
				</p>
			</div>

			<div className='flex border-b border-border'>
				{TABS.map((item) => (
					<button
						key={item.key}
						type='button'
						onClick={() => setTab(item.key)}
						className={`flex-1 border-b-2 px-2 py-3 text-xs font-medium transition-colors ${
							tab === item.key
								? 'border-primary text-primary'
								: 'border-transparent text-muted-foreground hover:text-foreground'
						}`}
					>
						{item.label}
						<span className='ml-1.5 text-[10px] opacity-70'>
							{result.groups.find((g) => g.key === item.key)?.score}
						</span>
					</button>
				))}
			</div>

			<div className='max-h-80 space-y-1 overflow-y-auto p-3'>
				{group.checks.map((check) => (
					<button
						key={check.id}
						type='button'
						onClick={() => jump(check.id)}
						className='flex w-full gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/60'
					>
						<StatusIcon status={check.status} />
						<span className='min-w-0'>
							<span className='flex items-center justify-between gap-2 text-sm font-medium'>
								{check.label}
								<span className='shrink-0 text-[10px] text-muted-foreground'>
									{check.points}/{check.maxPoints}
								</span>
							</span>
							<span className='mt-0.5 block text-xs leading-snug text-muted-foreground'>
								{check.detail}
							</span>
						</span>
					</button>
				))}
			</div>

			{suggestions.length ? (
				<div className='border-t border-border p-4'>
					<p className='flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em]'>
						<IconSparkles className='size-3.5 text-primary' aria-hidden />
						Improve first
					</p>
					<ul className='mt-3 space-y-2'>
						{suggestions.slice(0, 4).map((check) => (
							<li key={check.id}>
								<button
									type='button'
									onClick={() => jump(check.id)}
									className='text-left text-xs leading-snug text-muted-foreground transition-colors hover:text-primary'
								>
									{check.detail}
								</button>
							</li>
						))}
					</ul>
				</div>
			) : null}
		</div>
	);
}
