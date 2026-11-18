/*
 * Server-side Markdown rendering for blog posts: render with marked, add
 * heading IDs, then sanitize. Never import this module from client code —
 * `sanitize-html` is Node-only. The editor preview uses a client-safe path.
 */
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { slugify } from '@/components/pages/blog/types';

marked.setOptions({ gfm: true, breaks: false });

const ALLOWED_TAGS = [
	...sanitizeHtml.defaults.allowedTags,
	'img',
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'figure',
	'figcaption',
	'del',
];

/** Render Markdown to HTML with stable heading IDs for the table of contents. */
export function transformMarkdown(markdown: string): string {
	const html = marked.parse(markdown) as string;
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

/** Sanitized, safe HTML ready to render in an article. */
export function renderMarkdown(markdown: string): string {
	return sanitizeHtml(transformMarkdown(markdown), {
		allowedTags: ALLOWED_TAGS,
		allowedAttributes: {
			a: ['href', 'title', 'rel', 'target'],
			div: ['class'],
			img: ['src', 'alt', 'title', 'loading', 'decoding', 'width', 'height'],
			h1: ['id'],
			h2: ['id'],
			h3: ['id'],
			h4: ['id'],
			h5: ['id'],
			h6: ['id'],
		},
		allowedSchemes: ['http', 'https', 'mailto', 'tel'],
		allowedSchemesByTag: { img: ['http', 'https', 'data'] },
		allowProtocolRelative: false,
		transformTags: {
			a: (_tagName, attribs) => ({
				tagName: 'a',
				attribs: {
					...attribs,
					...(attribs.href?.includes('://') || attribs.href?.startsWith('//')
						? { rel: 'noopener noreferrer nofollow' }
						: {}),
				},
			}),
			img: (_tagName, attribs) => ({
				tagName: 'img',
				attribs: {
					...attribs,
					src:
						attribs.src?.startsWith('data:') &&
						!attribs.src.startsWith('data:image/')
							? ''
							: (attribs.src ?? ''),
					loading: 'lazy',
					decoding: 'async',
				},
			}),
		},
	});
}
