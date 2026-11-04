// Split-pane markdown editor for the blog admin. The preview uses the same
// client-safe marked pipeline as production, but is rendered only for the
// signed-in admin; the public page re-renders and sanitizes server-side.
import {
	IconBold,
	IconCode,
	IconColumns2,
	IconEye,
	IconH2,
	IconH3,
	IconItalic,
	IconLink,
	IconList,
	IconListNumbers,
	IconPencil,
	IconQuote,
} from '@tabler/icons-react';
import { useId, useRef, useState } from 'react';
import { renderMarkdownPreview } from '@/lib/preview-markdown';
import { cn } from '@/lib/utils';

type Props = {
	value: string;
	onChange: (value: string) => void;
	disabled?: boolean;
};

export function MarkdownEditor({ value, onChange, disabled }: Props) {
	const [viewMode, setViewMode] = useState<'write' | 'preview' | 'split'>(
		'write',
	);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const editorId = useId();

	function wrapSelection(before: string, after = before, placeholder = 'text') {
		const el = textareaRef.current;
		if (!el || disabled) return;
		const start = el.selectionStart;
		const end = el.selectionEnd;
		const selected = value.slice(start, end) || placeholder;
		const next =
			value.slice(0, start) + before + selected + after + value.slice(end);
		onChange(next);
		requestAnimationFrame(() => {
			el.focus();
			el.setSelectionRange(
				start + before.length,
				start + before.length + selected.length,
			);
		});
	}

	function linePrefix(prefix: string) {
		const el = textareaRef.current;
		if (!el || disabled) return;
		const start = el.selectionStart;
		const lineStart = value.lastIndexOf('\n', start - 1) + 1;
		onChange(value.slice(0, lineStart) + prefix + value.slice(lineStart));
		requestAnimationFrame(() => {
			el.focus();
			el.setSelectionRange(start + prefix.length, start + prefix.length);
		});
	}

	const tools = [
		{ icon: IconH2, title: 'Heading 2', run: () => linePrefix('## ') },
		{ icon: IconH3, title: 'Heading 3', run: () => linePrefix('### ') },
		{ icon: IconBold, title: 'Bold', run: () => wrapSelection('**') },
		{ icon: IconItalic, title: 'Italic', run: () => wrapSelection('_') },
		{ icon: IconQuote, title: 'Quote', run: () => linePrefix('> ') },
		{ icon: IconList, title: 'Bullet list', run: () => linePrefix('- ') },
		{
			icon: IconListNumbers,
			title: 'Numbered list',
			run: () => linePrefix('1. '),
		},
		{
			icon: IconLink,
			title: 'Link',
			run: () => wrapSelection('[', '](https://)', 'label'),
		},
		{
			icon: IconCode,
			title: 'Code block',
			run: () => wrapSelection('\n```\n', '\n```\n', 'code'),
		},
	];

	const previewHtml = renderMarkdownPreview(
		value || '*Nothing to preview yet.*',
	);

	return (
		<div className='rounded-lg border border-border bg-background'>
			<div className='flex flex-wrap items-center gap-1 border-b border-border px-2 py-1.5'>
				{tools.map((tool) => (
					<button
						key={tool.title}
						type='button'
						title={tool.title}
						aria-label={tool.title}
						onClick={tool.run}
						disabled={disabled}
						className='rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50'
					>
						<tool.icon className='size-4' stroke={1.75} />
					</button>
				))}

				<span className='mx-auto' />

				<div className='flex items-center overflow-hidden rounded border border-border'>
					{[
						{ mode: 'write' as const, label: 'Write', icon: IconPencil },
						{ mode: 'split' as const, label: 'Split', icon: IconColumns2 },
						{ mode: 'preview' as const, label: 'Preview', icon: IconEye },
					].map((item) => (
						<button
							key={item.mode}
							type='button'
							onClick={() => setViewMode(item.mode)}
							aria-pressed={viewMode === item.mode}
							className={cn(
								'flex items-center gap-1 px-2 py-1 text-xs font-medium',
								viewMode === item.mode
									? 'bg-primary text-primary-foreground'
									: 'text-muted-foreground hover:bg-muted',
							)}
						>
							<item.icon className='size-3.5' />
							{item.label}
						</button>
					))}
				</div>
			</div>

			{viewMode === 'split' ? (
				<div className='flex min-h-[420px]'>
					<textarea
						id={editorId}
						ref={textareaRef}
						value={value}
						onChange={(event) => onChange(event.target.value)}
						disabled={disabled}
						aria-label='Article body (markdown)'
						placeholder={'## Section heading\n\nWrite in markdown…'}
						spellCheck
						className='w-1/2 resize-y border-r border-border bg-transparent px-4 py-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted-foreground/60'
					/>
					<div
						className='article-body w-1/2 overflow-y-auto px-4 py-4'
						// biome-ignore lint/security/noDangerouslySetInnerHtml: admin-only preview; public output is sanitized server-side
						dangerouslySetInnerHTML={{ __html: previewHtml }}
					/>
				</div>
			) : viewMode === 'preview' ? (
				<div
					className='article-body min-h-[420px] max-w-none px-4 py-4'
					// biome-ignore lint/security/noDangerouslySetInnerHtml: admin-only preview; public output is sanitized server-side
					dangerouslySetInnerHTML={{ __html: previewHtml }}
				/>
			) : (
				<textarea
					id={editorId}
					ref={textareaRef}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					disabled={disabled}
					aria-label='Article body (markdown)'
					placeholder={'## Section heading\n\nWrite in markdown…'}
					spellCheck
					className='min-h-[420px] w-full resize-y bg-transparent px-4 py-3 font-mono text-sm leading-relaxed outline-none placeholder:text-muted-foreground/60'
				/>
			)}

			<div className='flex items-center justify-between border-t border-border px-3 py-1.5 text-[11px] text-muted-foreground'>
				<span>{value.trim().split(/\s+/).filter(Boolean).length} words</span>
				<span>Markdown supported</span>
			</div>
		</div>
	);
}
