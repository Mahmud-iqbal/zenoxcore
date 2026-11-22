import { describe, expect, test } from 'bun:test';
import { formatPostDate, toSources } from '@/components/pages/blog/types';

describe('formatPostDate', () => {
	test('renders the UTC calendar day regardless of the runtime timezone', () => {
		// In a negative offset this would be the previous day without timeZone UTC.
		expect(formatPostDate('2026-03-15T00:30:00.000Z')).toBe('Mar 15, 2026');
	});
});

describe('toSources', () => {
	test('keeps http(s) sources and drops unsafe URLs', () => {
		expect(
			toSources([
				{ title: 'MDN', url: 'https://developer.mozilla.org/' },
				{ title: 'Bad', url: 'javascript:alert(1)' },
			]),
		).toEqual([{ title: 'MDN', url: 'https://developer.mozilla.org/' }]);
	});
});
