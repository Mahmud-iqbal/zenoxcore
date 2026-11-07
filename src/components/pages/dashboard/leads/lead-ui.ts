import type { LeadStatus } from '@/lib/lead';

export function statusVariant(
	status: LeadStatus,
): 'default' | 'secondary' | 'destructive' | 'outline' {
	switch (status) {
		case 'won':
			return 'default';
		case 'lost':
			return 'destructive';
		case 'new':
			return 'secondary';
		default:
			return 'outline';
	}
}

/** Only render http(s) links from the database, never javascript:/data:. */
export function safeHttpUrl(value: string | null): string | null {
	if (!value) return null;
	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:'
			? url.toString()
			: null;
	} catch {
		return null;
	}
}
