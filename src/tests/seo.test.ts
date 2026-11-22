import { describe, expect, test } from 'bun:test';
import {
	renderBlogLlmsSection,
	renderRssFeed,
	type SeoPost,
} from '@/server/seo-render';

const post: SeoPost = {
	slug: 'sample',
	title: 'Sample article',
	excerpt: 'A short summary.',
	tags: ['ai'],
	coverImage: null,
	createdAt: '2026-01-01T00:00:00.000Z',
	updatedAt: '2026-01-02T00:00:00.000Z',
};

describe('XML outputs', () => {
	test('removes illegal XML control characters', () => {
		const xml = renderRssFeed([{ ...post, title: `Bad\u0001title` }]);

		expect(xml).not.toContain('\u0001');
		expect(xml).toContain('Badtitle');
	});

	test('uses createdAt as the RSS pubDate', () => {
		const feed = renderRssFeed([post]);

		expect(feed).toContain('<pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>');
	});
});

describe('llms.txt output', () => {
	test('escapes Markdown link syntax in author-controlled text', () => {
		const text = renderBlogLlmsSection([
			{ ...post, title: 'A [title] with brackets', tags: ['a]b'] },
		]);

		expect(text).toContain('A \\[title\\] with brackets');
		expect(text).toContain('a\\]b');
	});

	test('collapses newlines in interpolated metadata', () => {
		const text = renderBlogLlmsSection([
			{ ...post, excerpt: 'line one\nline two' },
		]);

		expect(text).toContain('line one line two');
	});
});
