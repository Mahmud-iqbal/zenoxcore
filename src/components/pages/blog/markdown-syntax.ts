/*
 * Client-safe Markdown syntax for article blocks. Shared by the server
 * renderer and the dashboard preview so authors see exactly what visitors see.
 *
 * Supported fenced blocks:
 *
 *   :::note A short title
 *   Body copy (Markdown).
 *   :::
 *
 *   :::tip | :::warning
 *
 *   :::stats
 *   - 9+ | Years building websites
 *   - 120+ | Projects shipped
 *   :::
 *
 * Numbered H3/H2 headings (e.g. "1. Discovery") are also rendered as step
 * headings with a badge; no extra syntax needed.
 */
import { marked } from 'marked';
import { slugify } from './types';

marked.setOptions({ gfm: true, breaks: false });

const BLOCK_TYPES = new Set(['note', 'tip', 'warning', 'stats']);
const DEFAULT_TITLES: Record<string, string> = {
	note: 'Note',
	tip: 'Tip',
	warning: 'Important',
};

type CustomBlock = { type: string; title: string; body: string };

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => {
		const entities: Record<string, string> = {
			'&': '&amp;',
			'<': '&lt;',
			'>': '&gt;',
			'"': '&quot;',
			"'": '&#39;',
		};
		return entities[char] ?? char;
	});
}

/** Pull `:::type` fences out so marked never sees them. */
function extractBlocks(markdown: string): {
	markdown: string;
	blocks: CustomBlock[];
} {
	const lines = markdown.split('\n');
	const out: string[] = [];
	const blocks: CustomBlock[] = [];
	let index = 0;

	while (index < lines.length) {
		const open = /^:::([\w-]+)(?:\s+(.*))?\s*$/.exec(lines[index]);
		if (!open || !BLOCK_TYPES.has(open[1].toLowerCase())) {
			out.push(lines[index]);
			index += 1;
			continue;
		}

		const type = open[1].toLowerCase();
		const title = (open[2] ?? '').trim();
		const body: string[] = [];
		index += 1;
		while (index < lines.length && !/^:::\s*$/.test(lines[index])) {
			body.push(lines[index]);
			index += 1;
		}
		if (index < lines.length) index += 1; // consume the closing fence

		blocks.push({ type, title, body: body.join('\n') });
		out.push(`\n\nZENOX_BLOCK_${blocks.length - 1}\n\n`);
	}

	return { markdown: out.join('\n'), blocks };
}

function renderBlock(block: CustomBlock): string {
	if (block.type === 'stats') {
		const items = block.body
			.split('\n')
			.map((line) => line.trim().replace(/^[-*]\s+/, ''))
			.filter(Boolean)
			.map((line) => {
				const [value, ...rest] = line.split('|');
				return { value: value.trim(), label: rest.join('|').trim() };
			})
			.filter((item) => item.value && item.label);

		if (items.length === 0) return '';
		return `<div class="stat-band">${items
			.map(
				(item) =>
					`<div class="stat-item"><span class="stat-value">${escapeHtml(
						item.value,
					)}</span><span class="stat-label">${escapeHtml(item.label)}</span></div>`,
			)
			.join('')}</div>`;
	}

	const title = block.title || DEFAULT_TITLES[block.type] || block.type;
	const body = marked.parse(block.body) as string;
	return `<div class="callout callout-${block.type}"><p class="callout-title">${escapeHtml(
		title,
	)}</p>${body}</div>`;
}

/** Stable heading IDs for the table of contents. */
function addHeadingIds(html: string): string {
	const used = new Set<string>();
	return html.replace(
		/<h([1-6])>([\s\S]*?)<\/h\1>/g,
		(_match, level, inner) => {
			const text = String(inner)
				.replace(/<[^>]+>/g, '')
				.trim();
			const base = slugify(text) || 'section';
			let id = base;
			let suffix = 2;
			while (used.has(id)) id = `${base}-${suffix++}`;
			used.add(id);
			return `<h${level} id="${id}">${inner}</h${level}>`;
		},
	);
}

/** Turn "1. Discovery" headings into numbered step headings. */
function styleStepHeadings(html: string): string {
	return html.replace(
		/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g,
		(match, level, attrs: string, inner: string) => {
			if (attrs.includes('step-heading')) return match;
			const text = inner.replace(/<[^>]+>/g, '').trim();
			const numbered = /^(\d+)[.)]\s*(.*)$/.exec(text);
			if (!numbered) return match;

			const rest = inner.replace(/^\s*\d+[.)]\s*/, '');
			const withClass = /class="([^"]*)"/.test(attrs)
				? attrs.replace(/class="([^"]*)"/, `class="$1 step-heading"`)
				: `${attrs} class="step-heading"`;
			return `<h${level}${withClass}><span class="step-num" aria-hidden="true">${
				numbered[1]
			}</span>${rest}</h${level}>`;
		},
	);
}

/** Full article HTML — still needs sanitizing before it reaches visitors. */
export function renderArticleHtml(markdown: string): string {
	const { markdown: cleaned, blocks } = extractBlocks(markdown);
	let html = marked.parse(cleaned) as string;

	html = html.replace(/<p>\s*(ZENOX_BLOCK_\d+)\s*<\/p>/g, (_match, token) => {
		const index = Number(String(token).replace('ZENOX_BLOCK_', ''));
		return blocks[index] ? renderBlock(blocks[index]) : '';
	});

	html = addHeadingIds(html);
	return styleStepHeadings(html);
}
