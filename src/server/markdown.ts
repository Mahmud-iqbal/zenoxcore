/*
 * Server-side Markdown rendering for blog posts: render with the shared article
 * syntax, then sanitize. Never import this module from client code —
 * `sanitize-html` is Node-only. The editor preview calls this module through
 * the `renderPostPreview` server function so it gets the same sanitization.
 */
import sanitizeHtml from 'sanitize-html';
import { renderArticleHtml } from '@/components/pages/blog/markdown-syntax';

/**
 * Only inline raster images may use a `data:` URI. Normalize before testing:
 * sanitize-html strips leading control characters/entities when it checks a
 * scheme, so a raw `startsWith('data:')` can be bypassed with a leading space,
 * tab or `&#32;` — the scheme is then allowed but the raster check never fires.
 */
function safeImageSrc(value: string): string {
	const normalized = value
		.split('')
		.filter((char) => char.charCodeAt(0) > 0x20)
		.join('')
		.toLowerCase();
	if (!normalized.startsWith('data:')) return value;
	if (
		/^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/]+={0,2}$/.test(
			normalized,
		)
	) {
		return normalized;
	}
	return '';
}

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
	'span',
	'table',
	'thead',
	'tbody',
	'tfoot',
	'tr',
	'th',
	'td',
];

/** Sanitized, safe HTML ready to render in an article. */
export function renderMarkdown(markdown: string): string {
	return sanitizeHtml(renderArticleHtml(markdown), {
		allowedTags: ALLOWED_TAGS,
		allowedAttributes: {
			a: ['href', 'title', 'rel', 'target'],
			div: ['class'],
			span: ['class'],
			img: ['src', 'alt', 'title', 'loading', 'decoding', 'width', 'height'],
			h1: ['id', 'class'],
			h2: ['id', 'class'],
			h3: ['id', 'class'],
			h4: ['id', 'class'],
			h5: ['id', 'class'],
			h6: ['id', 'class'],
			table: ['class'],
			th: ['align', 'colspan', 'rowspan'],
			td: ['align', 'colspan', 'rowspan'],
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
					src: safeImageSrc(attribs.src ?? ''),
					loading: 'lazy',
					decoding: 'async',
				},
			}),
		},
	});
}
