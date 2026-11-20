import {
	IconArrowUpRight,
	IconSend,
	IconThumbDown,
	IconThumbUp,
	IconX,
} from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import {
	type ChatLanguage,
	detectChatLanguage,
	isAllowedChatHost,
} from '@/lib/chat';
import { site } from '@/lib/site';
import {
	answerQuestion,
	getChatSuggestions,
	setChatQuestionFeedback,
} from '@/server/chat';

type Source = { url: string; label: string; isNew?: boolean };

type Message = {
	id: number;
	role: 'user' | 'assistant';
	content: string;
	sources: Source[];
	followUps?: string[];
	source?: string;
	recordId?: string;
	feedback?: 'up' | 'down';
};

type Suggestion = { label: string; labelBn: string; query: string };

const FALLBACK_SUGGESTIONS: Suggestion[] = [
	{
		label: 'What services do you offer?',
		labelBn: 'আপনাদের সেবা কী?',
		query: 'What services do you offer?',
	},
	{
		label: 'Show me your recent work',
		labelBn: 'সাম্প্রতিক কাজ দেখুন',
		query: 'Show me your recent work',
	},
	{
		label: 'Find an article about AI',
		labelBn: 'AI নিয়ে প্রবন্ধ খুঁজুন',
		query: 'Find an article about AI',
	},
	{
		label: 'How can I contact you?',
		labelBn: 'কীভাবে যোগাযোগ করব?',
		query: 'How can I contact you?',
	},
];

function greetingFor(language: ChatLanguage): Message {
	return {
		id: 0,
		role: 'assistant',
		content:
			language === 'bn'
				? `নমুনা! আমি ${site.name} সাইটের পেজ খুঁজে দিতে পারি। আমাদের সেবা, কাজ, প্রবন্ধ বা FAQ সম্পর্কে জিজ্ঞাসা করুন — আমি সঠিক পেজের লিংক দেব।`
				: `Hi! I'll help you find things on ${site.name}. Ask about our services, projects, articles or FAQs — I'll point you to the right page.`,
		sources: [],
	};
}

/** Render [1], [2] markers from model answers as links to the real pages. */
function AnswerText({
	content,
	sources,
}: {
	content: string;
	sources: Source[];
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
	const [messages, setMessages] = useState<Message[]>([greetingFor('en')]);
	const [input, setInput] = useState('');
	const [loading, setLoading] = useState(false);
	const [language, setLanguage] = useState<ChatLanguage>('en');
	const [suggestions, setSuggestions] =
		useState<Suggestion[]>(FALLBACK_SUGGESTIONS);
	const nextId = useRef(1);
	const listRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);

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
			behavior: 'smooth',
		});
	}, [messages, loading]);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open]);

	const changeLanguage = (next: ChatLanguage) => {
		setLanguage(next);
		setMessages((current) =>
			current.map((message) =>
				message.id === 0 ? greetingFor(next) : message,
			),
		);
	};

	const send = async (text: string) => {
		const question = text.trim();
		if (!question || loading) return;
		const detected = detectChatLanguage(question);
		setLanguage(detected);

		setInput('');
		setMessages((current) => [
			...current,
			{ id: nextId.current++, role: 'user', content: question, sources: [] },
		]);
		setLoading(true);
		try {
			const reply = await answerQuestion({
				data: {
					message: question,
					path: window.location.pathname,
					language: detected,
				},
			});
			setMessages((current) => [
				...current,
				{
					id: nextId.current++,
					role: 'assistant',
					content: reply.answer,
					sources: reply.sources,
					followUps: reply.followUps,
					source: reply.source,
					recordId: reply.id,
				},
			]);
		} catch {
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
			const result = await setChatQuestionFeedback({
				data: { id: message.recordId, helpful },
			});
			if (!result.ok) throw new Error('feedback failed');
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
					className='fixed right-5 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-40 flex h-[min(70svh,34rem)] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl shadow-black/30 sm:w-96'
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
								{language === 'bn'
									? 'এই সাইটের পেজ খুঁজুন'
									: 'Find pages on this website'}
							</p>
						</div>
						<div className='flex shrink-0 rounded-md bg-primary-foreground/10 p-0.5'>
							{(
								[
									['en', 'EN'],
									['bn', 'বাং'],
								] as const
							).map(([value, label]) => (
								<button
									key={value}
									type='button'
									onClick={() => changeLanguage(value)}
									aria-pressed={language === value}
									className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
										language === value
											? 'bg-primary-foreground text-primary'
											: 'text-primary-foreground/70 hover:text-primary-foreground'
									}`}
								>
									{label}
								</button>
							))}
						</div>
						<button
							type='button'
							onClick={() => setOpen(false)}
							aria-label='Close chat'
							className='rounded-md p-1.5 transition-colors hover:bg-primary-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground'
						>
							<IconX className='size-4' stroke={1.75} aria-hidden />
						</button>
					</header>

					<div
						ref={listRef}
						aria-live='polite'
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
									/>
									{message.sources.length > 0 && (
										<div className='mt-3 flex flex-col gap-1 border-t border-border/60 pt-2'>
											{message.sources.map((source) => (
												<a
													key={source.url}
													href={source.url}
													target='_blank'
													rel='noreferrer'
													className='group flex items-start gap-1.5 rounded-md px-1 py-1 text-sm font-medium text-primary transition-colors hover:bg-primary/10'
												>
													<span className='min-w-0 flex-1'>
														{source.label}
														{source.isNew && (
															<span className='ml-1.5 inline-block rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary'>
																New
															</span>
														)}
													</span>
													<IconArrowUpRight
														className='mt-0.5 size-3.5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5'
														stroke={1.75}
														aria-hidden
													/>
												</a>
											))}
										</div>
									)}
									{message.role === 'assistant' &&
										message.followUps &&
										message.followUps.length > 0 && (
											<div className='mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-2'>
												{message.followUps.map((followUp) => (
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
												{language === 'bn'
													? 'এটি কি সাহায্য করেছে?'
													: 'Was this helpful?'}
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
										{language === 'bn' ? suggestion.labelBn : suggestion.label}
									</button>
								))}
							</div>
						)}

						{loading && (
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
							placeholder={
								language === 'bn'
									? 'আপনার প্রশ্ন লিখুন…'
									: 'Ask about our work, services…'
							}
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
				type='button'
				onClick={() => setOpen((value) => !value)}
				aria-label={open ? 'Close finder' : `Ask ${site.name}`}
				aria-expanded={open}
				className='group fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-black/25 transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none motion-reduce:transition-none'
			>
				<span
					aria-hidden
					className='absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40 motion-reduce:animate-none'
				/>
				<img
					src='/logo.png'
					alt=''
					width={30}
					height={30}
					className='size-7 rounded-full bg-white p-0.5'
				/>
				<span className='pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block'>
					Ask {site.name}
				</span>
			</button>
		</>
	);
}
