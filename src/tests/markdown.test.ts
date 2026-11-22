import { describe, expect, test } from 'bun:test';
import { renderMarkdown } from '@/server/markdown';

describe('renderMarkdown sanitization', () => {
	test('strips script tags and event handler attributes', () => {
		const html = renderMarkdown(
			[
				'<script>alert(1)</script>',
				'',
				'<img src="https://example.com/a.png" onerror="alert(1)" alt="example" />',
			].join('\n'),
		);

		expect(html).not.toContain('<script');
		expect(html).not.toContain('onerror');
		expect(html).not.toContain('alert(1)');
		expect(html).toContain('<img');
	});

	test('drops javascript and protocol-relative links', () => {
		const html = renderMarkdown(
			['[bad](javascript:alert(1))', '[also bad](//evil.example)'].join('\n'),
		);

		expect(html).not.toContain('javascript:');
		expect(html).not.toContain('//evil.example');
	});

	test('keeps safe external links with a noopener rel', () => {
		const html = renderMarkdown('[example](https://example.com)');

		expect(html).toContain('href="https://example.com"');
		expect(html).toContain('rel="noopener noreferrer nofollow"');
	});

	test('allows raster data images but not other data URIs', () => {
		const png = renderMarkdown(
			'<img src="data:image/png;base64,iVBORw0KGgo=" alt="png" />',
		);
		const html = renderMarkdown(
			'<img src="data:text/html;base64,PHNjcmlwdD4=" alt="html" />',
		);

		expect(png).toContain('data:image/png;base64');
		expect(html).not.toContain('data:');
	});

	test('rejects data URIs hidden behind whitespace or entities', () => {
		const payload = 'data:image/svg+xml;base64,PHN2Zz4=';
		const variants = [
			`<img src=" ${payload}" />`,
			`<img src="&#32;${payload}" />`,
			`<img src="\t${payload}" />`,
			`<img src="data:IMAGE/SVG+XML;base64,PHN2Zz4=" />`,
		];

		for (const variant of variants) {
			expect(renderMarkdown(variant)).not.toContain('data:');
		}
	});

	test('keeps heading ids used by the table of contents', () => {
		const html = renderMarkdown('## Getting started');

		expect(html).toContain('<h2');
		expect(html).toMatch(/id="getting-started"/);
	});
});
