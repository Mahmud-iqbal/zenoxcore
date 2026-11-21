import { IconRobot, IconSearch } from '@tabler/icons-react';
import { createFileRoute } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { site } from '@/lib/site';
import { getChatQuestions } from '@/server/chat';

export const Route = createFileRoute('/dashboard/chat-questions')({
	loader: () => getChatQuestions(),
	component: ChatQuestionsPage,
});

function formatDate(value: Date | string) {
	return new Intl.DateTimeFormat('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	}).format(new Date(value));
}

type Filter = 'all' | 'gaps';

function ChatQuestionsPage() {
	const questions = Route.useLoaderData();
	const [query, setQuery] = useState('');
	const [filter, setFilter] = useState<Filter>('all');

	const gaps = questions.filter((item) => item.unanswered).length;
	const filtered = useMemo(() => {
		const needle = query.trim().toLowerCase();
		return questions.filter((item) => {
			if (filter === 'gaps' && !item.unanswered) return false;
			if (!needle) return true;
			return (
				item.question.toLowerCase().includes(needle) ||
				item.answer.toLowerCase().includes(needle) ||
				(item.path ?? '').toLowerCase().includes(needle)
			);
		});
	}, [questions, query, filter]);

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex flex-wrap items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>
							Chat questions
						</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							What visitors asked the site finder. No IP addresses or personal
							details are stored.
						</p>
					</div>
					<div className='flex flex-wrap gap-2'>
						<Badge variant='outline' className='shrink-0'>
							{questions.length} total
						</Badge>
						<Badge
							variant={gaps > 0 ? 'default' : 'outline'}
							className='shrink-0'
						>
							{gaps} without a match
						</Badge>
					</div>
				</div>

				<div className='mt-6 flex flex-wrap items-center gap-2'>
					<div className='relative min-w-56 flex-1'>
						<IconSearch
							className='absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground'
							aria-hidden
						/>
						<input
							type='search'
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder='Search questions, answers or pages'
							aria-label='Search chat questions'
							className='h-10 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40'
						/>
					</div>
					<div className='flex rounded-lg border border-border bg-card p-1'>
						{(
							[
								['all', 'All questions'],
								['gaps', 'Content gaps'],
							] as const
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setFilter(value)}
								aria-pressed={filter === value}
								className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
									filter === value
										? 'bg-primary text-primary-foreground'
										: 'text-muted-foreground hover:text-foreground'
								}`}
							>
								{label}
							</button>
						))}
					</div>
				</div>

				<div className='mt-4 overflow-hidden rounded-xl border border-border bg-card'>
					{filtered.length === 0 ? (
						<div className='flex flex-col items-center justify-center px-6 py-16 text-center'>
							<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
								<IconRobot className='size-5' aria-hidden />
							</span>
							<p className='mt-4 font-medium'>
								{questions.length === 0
									? 'No questions yet'
									: 'Nothing matches that filter'}
							</p>
							<p className='mt-1 text-sm text-muted-foreground'>
								{questions.length === 0
									? 'Questions asked through the site finder will appear here.'
									: 'Try a different search term or switch back to all questions.'}
							</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Question</TableHead>
									<TableHead>Answer</TableHead>
									<TableHead>Page</TableHead>
									<TableHead>Asked</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filtered.map((item) => (
									<TableRow key={item.id}>
										<TableCell className='max-w-xs align-top'>
											<div className='font-medium'>{item.question}</div>
											<div className='mt-2 flex flex-wrap items-center gap-1'>
												{item.unanswered && (
													<Badge variant='destructive' className='text-[10px]'>
														No match
													</Badge>
												)}
												{item.source && item.source !== 'local' && (
													<Badge
														variant={
															item.source.startsWith('model')
																? 'default'
																: 'outline'
														}
														className='text-[10px]'
													>
														{item.source.startsWith('model:')
															? item.source
																	.slice(6)
																	.replace(/^./, (c) => c.toUpperCase())
															: item.source === 'model'
																? 'Model'
																: item.source === 'cache'
																	? 'Cached'
																	: 'Curated'}
													</Badge>
												)}
												{item.leadKind && (
													<Badge variant='outline' className='text-[10px]'>
														{item.leadKind}
													</Badge>
												)}
												{item.helpful === true && (
													<Badge variant='outline' className='text-[10px]'>
														Helpful
													</Badge>
												)}
												{item.helpful === false && (
													<Badge variant='outline' className='text-[10px]'>
														Not helpful
													</Badge>
												)}
												{item.sources.map((source) => (
													<a
														key={source}
														href={source}
														target='_blank'
														rel='noreferrer'
														className='text-[11px] text-primary hover:underline'
													>
														Source ↗
													</a>
												))}
											</div>
											{item.unanswered && (
												<a
													href={`mailto:${site.email}?subject=${encodeURIComponent(`Site question: ${item.question}`)}`}
													className='mt-2 inline-block text-[11px] text-muted-foreground hover:text-primary hover:underline'
												>
													Answer this visitor ↗
												</a>
											)}
										</TableCell>
										<TableCell className='max-w-md align-top'>
											<div
												className='line-clamp-3 text-sm text-muted-foreground'
												title={item.answer}
											>
												{item.answer}
											</div>
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											{item.path ?? '—'}
										</TableCell>
										<TableCell className='align-top text-sm text-muted-foreground'>
											{formatDate(item.createdAt)}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</div>
			</div>
		</main>
	);
}
