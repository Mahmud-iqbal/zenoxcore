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
import { getChatSuggestions } from '@/server/chat';

type Source = { url: string; label: string; isNew?: boolean };

type Message = {
	id: number;
	role: 'user' | 'assistant';
	content: string;
	sources: Source[];
	recordId?: string;
	feedback?: 'up' | 'down';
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
		const history = messages
			.filter((message) => message.id !== 0)
			.slice(-6)
			.map((message) => ({ role: message.role, content: message.content }));

		setLoading(true);
		try {
			const response = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					message: question,
					history,
					path: window.location.pathname,
					language: detected,
				}),
			});
			const data = (await response.json()) as {
				answer?: string;
				sources?: Source[];
				error?: string;
				id?: string;
			};
			setMessages((current) => [
				...current,
				{
					id: nextId.current++,
					role: 'assistant',
					content:
						data.answer ??
						data.error ??
						'Something went wrong. Please try again.',
					sources: Array.isArray(data.sources) ? data.sources : [],
					recordId: data.id,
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
			await fetch('/api/chat-feedback', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ id: message.recordId, helpful }),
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
									<p className='whitespace-pre-wrap'>{message.content}</p>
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
										{suggestion.label}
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
