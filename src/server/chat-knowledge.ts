import * as about from '@/data/about';
import * as contact from '@/data/contact';
import * as faq from '@/data/faq';
import * as home from '@/data/home';
import * as legal from '@/data/legal';
import * as services from '@/data/services';
import * as stats from '@/data/stats';
import * as work from '@/data/work';
import { absoluteUrl } from '@/lib/seo';
import type { ChatChunk } from '@/server/chat';

/** Fields that carry no answer value (icons, decoration, image URLs). */
const SKIP_KEYS = new Set([
	'icon',
	'image',
	'coverImage',
	'imageAlt',
	'coverImageAlt',
	'iconSrc',
]);

function serialize(value: unknown, depth = 0): string[] {
	if (value == null) return [];
	if (typeof value === 'string') {
		const text = value.trim();
		return text ? [text] : [];
	}
	if (typeof value === 'number' || typeof value === 'boolean') {
		return [String(value)];
	}
	if (typeof value === 'function' || typeof value === 'symbol') return [];

	const indent = '  '.repeat(depth);

	if (Array.isArray(value)) {
		return value.flatMap((item) => {
			if (item != null && typeof item === 'object') {
				const lines = serialize(item, depth + 1);
				if (!lines.length) return [];
				return [`${indent}- ${lines[0]}`, ...lines.slice(1)];
			}
			const lines = serialize(item, depth);
			return lines.length ? [`${indent}- ${lines[0]}`] : [];
		});
	}

	if (typeof value === 'object') {
		return Object.entries(value as Record<string, unknown>).flatMap(
			([key, nested]) => {
				if (SKIP_KEYS.has(key)) return [];
				const lines = serialize(nested, depth + 1);
				if (!lines.length) return [];
				if (lines.length === 1) return [`${indent}${key}: ${lines[0]}`];
				return [`${indent}${key}:`, ...lines];
			},
		);
	}

	return [];
}

type Source = {
	label: string;
	path: string;
	module: Record<string, unknown>;
};

const SOURCES: Source[] = [
	{ label: 'Home', path: '/', module: home as Record<string, unknown> },
	{ label: 'About', path: '/about', module: about as Record<string, unknown> },
	{
		label: 'Services',
		path: '/services',
		module: services as Record<string, unknown>,
	},
	{ label: 'Work', path: '/work', module: work as Record<string, unknown> },
	{ label: 'FAQ', path: '/faq', module: faq as Record<string, unknown> },
	{
		label: 'Contact',
		path: '/contact',
		module: contact as Record<string, unknown>,
	},
	{
		label: 'Company stats',
		path: '/about',
		module: stats as Record<string, unknown>,
	},
	{
		label: 'Terms',
		path: '/terms',
		module: { terms: legal.terms },
	},
	{
		label: 'Privacy',
		path: '/privacy',
		module: { privacy: legal.privacy },
	},
];

/**
 * Turn every static data module into searchable chunks. Arrays of records get
 * one chunk per item so a single case study or service never dominates.
 */
export function siteDataChunks(): ChatChunk[] {
	return SOURCES.flatMap(({ label, path, module }) => {
		const source = absoluteUrl(path);
		return Object.entries(module).flatMap(([name, value]) => {
			if (value == null || typeof value === 'function') return [];
			const makeChunk = (title: string, data: unknown): ChatChunk[] => {
				const lines = serialize(data);
				if (!lines.length) return [];
				return [
					{
						title: `${label} — ${title}`,
						section: label,
						source,
						text: [`Source: ${source}`, ...lines].join('\n'),
					},
				];
			};

			if (
				Array.isArray(value) &&
				value.length > 1 &&
				value.every((item) => item != null && typeof item === 'object')
			) {
				return value.flatMap((item, index) => {
					const record = item as Record<string, unknown>;
					const title =
						(typeof record.name === 'string' && record.name) ||
						(typeof record.title === 'string' && record.title) ||
						(typeof record.client === 'string' && record.client) ||
						`${name} ${index + 1}`;
					return makeChunk(title, item);
				});
			}
			return makeChunk(name, value);
		});
	});
}
