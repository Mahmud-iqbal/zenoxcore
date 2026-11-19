import { IconRobot } from '@tabler/icons-react';
import { createFileRoute } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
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

function ChatQuestionsPage() {
	const questions = Route.useLoaderData();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>
							Chat questions
						</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							What visitors asked the site finder. No IP addresses or personal
							details are stored.
						</p>
					</div>
					<div className='flex shrink-0 gap-2'>
						{questions.filter((item) => item.unanswered).length > 0 && (
							<Badge variant='destructive'>
								{questions.filter((item) => item.unanswered).length} no match
							</Badge>
						)}
						<Badge variant='outline'>{questions.length} total</Badge>
					</div>
				</div>

				<div className='mt-8 overflow-hidden rounded-xl border border-border bg-card'>
					{questions.length === 0 ? (
						<div className='flex flex-col items-center justify-center px-6 py-16 text-center'>
							<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
								<IconRobot className='size-5' aria-hidden />
							</span>
							<p className='mt-4 font-medium'>No questions yet</p>
							<p className='mt-1 text-sm text-muted-foreground'>
								Questions asked through the site finder will appear here.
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
								{questions.map((item) => (
									<TableRow key={item.id}>
										<TableCell className='max-w-xs align-top'>
											<div className='font-medium'>{item.question}</div>
											{(item.unanswered || item.helpful !== null) && (
												<div className='mt-2 flex flex-wrap gap-1'>
													{item.unanswered && (
														<Badge
															variant='destructive'
															className='text-[10px]'
														>
															No match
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
												</div>
											)}
											{item.sources.length > 0 && (
												<div className='mt-2 flex flex-wrap gap-1'>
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
