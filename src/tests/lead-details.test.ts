import { describe, expect, test } from 'bun:test';
import {
	externalHref,
	formatLeadDate,
	leadSubtitle,
	leadTitle,
	whatsappHref,
} from '@/lib/lead-details';

const lead = {
	name: 'Jane Doe',
	company: 'Acme Studio',
	email: 'jane@example.com',
	phone: '+1 555 0100',
};

describe('leadTitle', () => {
	test('prefers the name and falls back through the available fields', () => {
		expect(leadTitle(lead)).toBe('Jane Doe');
		expect(leadTitle({ ...lead, name: null })).toBe('Acme Studio');
		expect(leadTitle({ ...lead, name: null, company: '  ' })).toBe(
			'jane@example.com',
		);
		expect(
			leadTitle({
				name: null,
				company: null,
				email: null,
				phone: '+1 555 0100',
			}),
		).toBe('+1 555 0100');
	});

	test('has a label for a completely empty lead', () => {
		expect(
			leadTitle({ name: null, company: null, email: null, phone: null }),
		).toBe('Unnamed lead');
	});
});

describe('leadSubtitle', () => {
	test('never repeats the title', () => {
		expect(leadSubtitle(lead)).toBe('Acme Studio');
		expect(leadSubtitle({ ...lead, name: null })).toBe('jane@example.com');
	});

	test('is null when no other field is available', () => {
		expect(
			leadSubtitle({ name: 'Jane', company: null, email: null, phone: null }),
		).toBeNull();
	});
});

describe('whatsappHref', () => {
	test('strips formatting from a number', () => {
		expect(whatsappHref('+1 (555) 010-2000')).toBe('https://wa.me/15550102000');
	});

	test('is null when no digits are present', () => {
		expect(whatsappHref(null)).toBeNull();
		expect(whatsappHref('call me')).toBeNull();
	});
});

describe('externalHref', () => {
	test('keeps valid schemes as-is', () => {
		expect(externalHref('https://example.com')).toBe('https://example.com');
		expect(externalHref('http://example.com')).toBe('http://example.com');
	});

	test('adds https:// to bare domains and ignores blank values', () => {
		expect(externalHref(' example.com ')).toBe('https://example.com');
		expect(externalHref('javascript:alert(1)')).toBe(
			'https://javascript:alert(1)',
		);
		expect(externalHref('  ')).toBeNull();
		expect(externalHref(null)).toBeNull();
	});
});

describe('formatLeadDate', () => {
	test('formats dates and times in a stable locale', () => {
		expect(formatLeadDate('2026-03-05T10:30:00Z')).toBe('5 Mar 2026');
		expect(
			formatLeadDate('2026-03-05T10:30:00Z', { withTime: true }),
		).toContain('5 Mar 2026');
	});

	test('uses a placeholder for missing or invalid dates', () => {
		expect(formatLeadDate('')).toBe('—');
		expect(formatLeadDate(null)).toBe('—');
		expect(formatLeadDate('not-a-date')).toBe('—');
	});
});
