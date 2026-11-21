import {
	IconArrowUpRight,
	IconSend,
	IconThumbDown,
	IconThumbUp,
	IconX,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { isAllowedChatHost } from '@/lib/chat';
import { site } from '@/lib/site';
import {
	answerQuestion,
	getChatSuggestions,
	setChatQuestionFeedback,
	trackChatClick,
} from '@/server/chat';
import type { ChatTurn } from '@/server/chat-model';

type Source = {
	url: string;
	label: string;
	isNew?: boolean;
	excerpt?: string;
};

type Message = {
	id: number;
	role: 'user' | 'assistant';
	content: string;
	sources: Source[];
	followUps?: string[];
	source?: string;
	recordId?: string;
	feedback?: 'up' | 'down';
	streaming?: boolean;
	leadKind?: string | null;
};

type AnswerFallback = {
	answer: string;
	sources: Source[];
	followUps?: string[];
	leadKind?: string | null;
};

type Suggestion = { label: string; query: string };

const FALLBACK_SUGGESTIONS: Suggestion[] = [
	{
		label: 'What services do you offer?',
		query: 'What services do you offer?',
	},
	{ label: 'Show me your recent work', query: 'Show me your recent work' },
	{ label: 'Find an article about AI', query: 'Find an article about AI' },
	{ label: 'How can I contact you?', query: 'How can I contact you?' },
];

const GREETING: Message = {
	id: 0,
	role: 'assistant',
	content: `Hi! I'll help you find things on ${site.name}. Ask about our services, projects, articles or FAQs — I'll point you to the right page.`,
	sources: [],
};

function AnswerText({
	content,
	sources,
	onOpen,
}: {
	content: string;
	sources: Source[];
	onOpen: (source: Source) => void;
}) {
	const parts = content.split(/(\[\d+\])/g);
	const seen = new Map<string, number>();
	const nextKey = (part: string) => {
		const count = seen.get(part) ?? 0;
		seen.set(part, count + 1);
		return `${part}-${count}`;
	};
	return (
		<p className='whitespace-pre-wrap'>
			{parts.map((part) => {
				const match = /^\[(\d+)\]$/.exec(part);
				const source = match ? sources[Number(match[1]) - 1] : undefined;
				if (!source) return <span key={nextKey(part)}>{part}</span>;
				return (
					<a
						key={nextKey(part)}
						href={source.url}
						target='_blank'
						rel='noreferrer'
						onClick={() => onOpen(source)}
						className='mx-0.5 rounded bg-primary/15 px-1 py-0.5 text-xs font-semibold text-primary hover:underline'
					>
						{match?.[1]}
					</a>
				);
			})}
		</p>
	);
}

/**
 * On-site finder launcher. Mounted in the public layout so it appears on
 * marketing pages only, and hides itself outside the allowed host.
 */
export function AiChatWidget() {
	const [visible, setVisible] = useState(false);
	const [open, setOpen] = useState(false);
	const [messages, setMessages] = useState<Message[]>([GREETING]);
	const [input, setInput] = useState('');
	const [loading, setLoading] = useState(false);
	const [suggestions, setSuggestions] =
		useState<Suggestion[]>(FALLBACK_SUGGESTIONS);
	const nextId = useRef(1);
	const listRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const launcherRef = useRef<HTMLButtonElement>(null);
	const [announcement, setAnnouncement] = useState('');

	useEffect(() => {
		setVisible(isAllowedChatHost(window.location.hostname));
	}, []);

	useEffect(() => {
		if (!visible) return;
		getChatSuggestions()
			.then((items) => {
				if (items.length > 0) setSuggestions(items);
			})
			.catch(() => {
				// Keep the fallback chips if the request fails.
			});
	}, [visible]);

	useEffect(() => {
		if (open) inputRef.current?.focus();
	}, [open]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-scroll when the transcript changes
	useEffect(() => {
		listRef.current?.scrollTo({
			top: listRef.current.scrollHeight,
			behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
				? 'auto'
				: 'smooth',
		});
	}, [messages, loading]);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
				launcherRef.current?.focus();
			}
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open]);

	const recordClick = (source: Source, recordId?: string) => {
		void trackChatClick({ data: { id: recordId, url: source.url } }).catch(
			() => {},
		);
	};

	const streamAnswer = async (
		messageId: number,
		id: string,
		question: string,
		token: string,
		history: ChatTurn[],
		fallback?: AnswerFallback,
	) => {
		const controller = new AbortController();
		// A hung stream must never leave the chat stuck in the loading state —
		// otherwise every later question is silently ignored by `send`.
		const timeout = setTimeout(() => controller.abort(), 90_000);
		try {
			const response = await fetch('/api/chat-stream', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ id, token, message: question, history }),
				signal: controller.signal,
			});
			if (!response.ok || !response.body) throw new Error('stream failed');

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = '';
			let finished = false;

			while (true) {
				const { done, value } = await reader.read();
				buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
				let end = buffer.indexOf('\n\n');
				while (end >= 0) {
					const frame = buffer.slice(0, end);
					buffer = buffer.slice(end + 2);
					for (const line of frame.split('\n')) {
						if (!line.startsWith('data: ')) continue;
						try {
							const event = JSON.parse(line.slice(6)) as {
								type?: string;
								text?: string;
								sources?: Source[];
								followUps?: string[];
							};
							if (event.type === 'delta' && event.text) {
								setMessages((current) =>
									current.map((item) =>
										item.id === messageId
											? {
													...item,
													content:
														item.content === 'Finding the best answer…'
															? (event.text ?? '')
															: item.content + (event.text ?? ''),
												}
											: item,
									),
								);
							} else if (event.type === 'done') {
								finished = true;
								setAnnouncement('Answer ready.');
								setMessages((current) =>
									current.map((item) =>
										item.id === messageId
											? {
													...item,
													sources: event.sources ?? item.sources,
													followUps: event.followUps ?? item.followUps,
													streaming: false,
												}
											: item,
									),
								);
							}
						} catch {
							// Ignore malformed frames.
						}
					}
					end = buffer.indexOf('\n\n');
				}
				if (done) break;
			}
			if (!finished) throw new Error('stream ended early');
		} catch {
			setAnnouncement('Answer could not be completed.');
			const failed = "Sorry, I couldn't finish that answer. Try again.";
			setMessages((current) =>
				current.map((item) => {
					if (item.id !== messageId) return item;
					let content = item.content;
					if (fallback?.answer) content = fallback.answer;
					else if (content === 'Finding the best answer…') content = failed;
					return {
						...item,
						content,
						sources: fallback?.sources ?? item.sources,
						followUps: fallback?.followUps ?? item.followUps,
						source: fallback ? 'local' : item.source,
						leadKind: fallback?.leadKind ?? item.leadKind,
						streaming: false,
					};
				}),
			);
		} finally {
			clearTimeout(timeout);
			setLoading(false);
		}
	};

	const send = async (text: string) => {
		const question = text.trim();
		if (!question || loading) return;

		setInput('');
		setMessages((current) => [
			...current,
			{ id: nextId.current++, role: 'user', content: question, sources: [] },
		]);
		// Remember the last few turns so follow-up questions stay coherent.
		const history: ChatTurn[] = messages
			.filter((message) => message.id !== 0 && message.content)
			.slice(-6)
			.map((message) => ({
				role: message.role as 'user' | 'assistant',
				content: message.content,
			}));

		setLoading(true);
		try {
			const reply = await answerQuestion({
				data: {
					message: question,
					path: window.location.pathname,
					history,
				},
			});
			const messageId = nextId.current++;
			setMessages((current) => [
				...current,
				{
					id: messageId,
					role: 'assistant',
					content: reply.stream ? 'Finding the best answer…' : reply.answer,
					sources: reply.sources,
					followUps: reply.followUps,
					source: reply.source,
					recordId: reply.id,
					streaming: Boolean(reply.stream),
					leadKind: reply.leadKind,
				},
			]);
			if (reply.stream && reply.id) {
				// Keep loading true for the whole stream; streamAnswer resets it.
				await streamAnswer(
					messageId,
					reply.id,
					question,
					reply.streamToken ?? '',
					history,
					reply.fallback,
				);
			} else {
				setAnnouncement('Answer ready.');
			}
		} catch {
			setAnnouncement('Answer could not be completed.');
			setMessages((current) => [
				...current,
				{
					id: nextId.current++,
					role: 'assistant',
					content: "I couldn't reach the assistant. Please try again.",
					sources: [],
				},
			]);
		} finally {
			// Guarantee the send button is usable again after every answer,
			// including unexpected failures.
			setLoading(false);
		}
	};

	const sendFeedback = async (message: Message, helpful: boolean) => {
		if (!message.recordId || message.feedback) return;
		const choice = helpful ? 'up' : 'down';
		setMessages((current) =>
			current.map((item) =>
				item.id === message.id ? { ...item, feedback: choice } : item,
			),
		);
		try {
			await setChatQuestionFeedback({
				data: { id: message.recordId, helpful },
			});
		} catch {
			setMessages((current) =>
				current.map((item) =>
					item.id === message.id ? { ...item, feedback: undefined } : item,
				),
			);
		}
	};

	if (!visible) return null;

	return (
		<>
			{open && (
				<section
					aria-label={`${site.name} finder`}
					className='fixed right-5 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 flex h-[min(70svh,34rem)] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl shadow-black/30 sm:bottom-[calc(5.75rem+env(safe-area-inset-bottom))] sm:w-96'
				>
					<header className='flex items-center gap-3 border-b border-border bg-primary px-4 py-3 text-primary-foreground'>
						<span className='flex size-8 items-center justify-center rounded-full bg-white'>
							<img
								src='/logo.png'
								alt=''
								width={24}
								height={24}
								className='size-6'
							/>
						</span>
						<div className='min-w-0 flex-1'>
							<p className='text-sm font-semibold'>Ask {site.name}</p>
							<p className='text-[11px] text-primary-foreground/75'>
								Find pages on this website
							</p>
						</div>
						<button
							type='button'
							onClick={() => {
								setOpen(false);
								launcherRef.current?.focus();
							}}
							aria-label='Close chat'
							className='rounded-md p-1.5 transition-colors hover:bg-primary-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground'
						>
							<IconX className='size-4' stroke={1.75} aria-hidden />
						</button>
					</header>

					<p className='sr-only' aria-live='polite'>
						{announcement}
					</p>
					<div
						ref={listRef}
						aria-live='off'
						className='flex-1 space-y-3 overflow-y-auto px-4 py-4'
					>
						{messages.map((message) => (
							<div
								key={message.id}
								className={
									message.role === 'user'
										? 'flex justify-end'
										: 'flex justify-start'
								}
							>
								<div
									className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
										message.role === 'user'
											? 'rounded-br-sm bg-primary text-primary-foreground'
											: 'rounded-bl-sm bg-muted text-foreground'
									}`}
								>
									<AnswerText
										content={message.content}
										sources={message.sources}
										onOpen={(source) => recordClick(source, message.recordId)}
									/>
									{message.streaming && (
										<span className='ml-1 inline-block size-1.5 animate-pulse rounded-full bg-primary align-middle' />
									)}
									{message.sources.length > 0 && (
										<div className='mt-3 flex flex-col gap-1 border-t border-border/60 pt-2'>
											{message.sources
												.filter(
													(source, index, all) =>
														all.findIndex((item) => item.url === source.url) ===
														index,
												)
												.map((source) => (
													<a
														key={source.url}
														href={source.url}
														target='_blank'
														rel='noreferrer'
														onClick={() =>
															recordClick(source, message.recordId)
														}
														className='group flex items-start gap-1.5 rounded-md px-1 py-1 transition-colors hover:bg-primary/10'
													>
														<span className='min-w-0 flex-1'>
															<span className='flex items-center gap-1 text-sm font-medium text-primary'>
																{source.label}
																{source.isNew && (
																	<span className='rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary'>
																		New
																	</span>
																)}
															</span>
															{source.excerpt && (
																<span className='mt-0.5 block text-[11px] leading-snug text-muted-foreground'>
																	{source.excerpt}
																</span>
															)}
														</span>
														<IconArrowUpRight
															className='mt-0.5 size-3.5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
															stroke={1.75}
															aria-hidden
														/>
													</a>
												))}
										</div>
									)}
									{message.leadKind && (
										<Link
											to='/contact'
											className='mt-3 inline-flex items-center gap-1 rounded-md bg-primary/15 px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/25'
										>
											{message.leadKind === 'careers'
												? 'Introduce yourself'
												: message.leadKind === 'sales'
													? 'Discuss your project'
													: 'Get in touch'}
											<IconArrowUpRight
												className='size-3'
												stroke={1.75}
												aria-hidden
											/>
										</Link>
									)}
									{message.role === 'assistant' &&
										message.followUps &&
										message.followUps.length > 0 && (
											<div className='mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-2'>
												{[...new Set(message.followUps)].map((followUp) => (
													<button
														key={followUp}
														type='button'
														onClick={() => void send(followUp)}
														className='rounded-full border border-primary/30 px-2.5 py-1 text-left text-[11px] font-medium text-primary transition-colors hover:bg-primary/10'
													>
														{followUp}
													</button>
												))}
											</div>
										)}
									{message.role === 'assistant' && message.recordId && (
										<div className='mt-2 flex items-center gap-1 border-t border-border/60 pt-2'>
											<span className='mr-auto text-[10px] text-muted-foreground'>
												Was this helpful?
											</span>
											<button
												type='button'
												aria-label='Yes, helpful'
												disabled={!!message.feedback}
												onClick={() => void sendFeedback(message, true)}
												className='rounded p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:cursor-default disabled:opacity-40'
											>
												<IconThumbUp
													className={`size-3.5 ${message.feedback === 'up' ? 'text-primary' : ''}`}
													stroke={1.75}
													aria-hidden
												/>
											</button>
											<button
												type='button'
												aria-label='No, not helpful'
												disabled={!!message.feedback}
												onClick={() => void sendFeedback(message, false)}
												className='rounded p-1 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:cursor-default disabled:opacity-40'
											>
												<IconThumbDown
													className={`size-3.5 ${message.feedback === 'down' ? 'text-primary' : ''}`}
													stroke={1.75}
													aria-hidden
												/>
											</button>
										</div>
									)}
								</div>
							</div>
						))}

						{messages.length === 1 && (
							<div className='flex flex-wrap gap-2 pt-1'>
								{suggestions.map((suggestion) => (
									<button
										key={suggestion.query}
										type='button'
										onClick={() => void send(suggestion.query)}
										className='rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary'
									>
										{suggestion.label}
									</button>
								))}
							</div>
						)}

						{loading && !messages.some((item) => item.streaming) && (
							<output className='flex justify-start'>
								<span className='sr-only'>Assistant is typing</span>
								<div className='flex gap-1 rounded-2xl rounded-bl-sm bg-muted px-4 py-3'>
									{[0, 1, 2].map((dot) => (
										<span
											key={dot}
											className='size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none'
											style={{ animationDelay: `${dot * 120}ms` }}
										/>
									))}
								</div>
							</output>
						)}
					</div>

					<form
						onSubmit={(event) => {
							event.preventDefault();
							void send(input);
						}}
						className='flex items-center gap-2 border-t border-border p-3'
					>
						<input
							ref={inputRef}
							value={input}
							onChange={(event) => setInput(event.target.value)}
							maxLength={500}
							placeholder='Ask about our work, services…'
							aria-label='Your question'
							className='h-10 min-w-0 flex-1 rounded-full border border-input bg-background px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40'
						/>
						<button
							type='submit'
							disabled={loading || !input.trim()}
							aria-label='Send question'
							className='flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 motion-reduce:transition-none'
						>
							<IconSend className='size-4' stroke={1.75} aria-hidden />
						</button>
					</form>
				</section>
			)}

			<button
				ref={launcherRef}
				type='button'
				onClick={() => setOpen((value) => !value)}
				aria-label={open ? 'Close finder' : `Ask ${site.name}`}
				aria-expanded={open}
				className='group fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-black/25 transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none motion-reduce:transition-none sm:right-5 sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:size-14'
			>
				<span
					aria-hidden
					className='absolute inset-0 -z-10 hidden rounded-full bg-primary/40 animate-ping motion-reduce:animate-none sm:block'
				/>
				<img
					src='/logo.png'
					alt=''
					width={26}
					height={26}
					className='size-6 rounded-full bg-white p-0.5 sm:size-7'
				/>
				<span className='pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block'>
					Ask {site.name}
				</span>
			</button>
		</>
	);
}
