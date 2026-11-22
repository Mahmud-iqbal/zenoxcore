import { describe, expect, test } from 'bun:test';
import { formatPostDate } from '@/components/pages/blog/types';

describe('formatPostDate', () => {
	test('renders the UTC calendar day regardless of the runtime timezone', () => {
		// In a negative offset this would be the previous day without timeZone UTC.
		expect(formatPostDate('2026-03-15T00:30:00.000Z')).toBe('Mar 15, 2026');
	});
});
