import { describe, expect, test } from 'bun:test';
import { renderArticleHtml } from '@/components/pages/blog/markdown-syntax';

describe('custom callout fences', () => {
	test('renders a normal callout', () => {
		const html = renderArticleHtml(':::tip\nA helpful tip.\n:::');

		expect(html).toContain('callout-tip');
		expect(html).toContain('A helpful tip.');
	});

	test('does not treat ::: inside a fenced code block as a callout', () => {
		const html = renderArticleHtml(
			['```md', ':::note', 'hello', ':::', '```'].join('\n'),
		);

		expect(html).not.toContain('callout-note');
		expect(html).toContain(':::note');
		expect(html).not.toContain('ZENOX_BLOCK');
	});

	test('leaves an unclosed fence as plain text', () => {
		const html = renderArticleHtml(':::note\nUnclosed\n\n## Still a heading');

		expect(html).not.toContain('callout-note');
		expect(html).toContain(':::note');
		expect(html).toContain('Still a heading');
	});

	test('supports a code fence inside a callout', () => {
		const html = renderArticleHtml(
			[':::warning', '```js', 'const x = 1;', '```', ':::'].join('\n'),
		);

		expect(html).toContain('callout-warning');
		expect(html).toContain('const x = 1;');
	});

	test('author text cannot collide with a block placeholder', () => {
		const html = renderArticleHtml(
			[':::note', 'Real callout.', ':::', '', 'ZENOX_BLOCK_0'].join('\n'),
		);

		expect(html.match(/callout-note/g)).toHaveLength(1);
		expect(html).toContain('ZENOX_BLOCK_0');
	});
});
