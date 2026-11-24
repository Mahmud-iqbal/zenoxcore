type LeadIdentity = {
	name: string | null;
	company: string | null;
	email: string | null;
	phone: string | null;
};

function firstText(...values: (string | null | undefined)[]): string | null {
	for (const value of values) {
		const trimmed = value?.trim();
		if (trimmed) return trimmed;
	}
	return null;
}

/** The single name used for a lead in the table, detail page and dialogs. */
export function leadTitle(lead: LeadIdentity): string {
	return (
		firstText(lead.name, lead.company, lead.email, lead.phone) ?? 'Unnamed lead'
	);
}

/** A short second line for the detail page header, never repeating the title. */
export function leadSubtitle(lead: LeadIdentity): string | null {
	const title = leadTitle(lead);
	return (
		[lead.company, lead.email, lead.phone, lead.name]
			.map((value) => value?.trim())
			.find((value) => value && value !== title) ?? null
	);
}

/** `wa.me` links accept digits only, optionally prefixed by a country code. */
export function whatsappHref(value: string | null | undefined): string | null {
	const digits = value?.replace(/\D/g, '') ?? '';
	return digits ? `https://wa.me/${digits}` : null;
}

/**
 * Older leads and seed data can be missing the scheme. Adding `https://` also
 * guarantees we never render a `javascript:` link from stored data.
 */
export function externalHref(value: string | null | undefined): string | null {
	const trimmed = value?.trim();
	if (!trimmed) return null;
	return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function formatLeadDate(
	value: string | null | undefined,
	{ withTime = false }: { withTime?: boolean } = {},
): string {
	if (!value?.trim()) return '—';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '—';
	return new Intl.DateTimeFormat('en-GB', {
		dateStyle: 'medium',
		...(withTime ? { timeStyle: 'short' as const } : {}),
	}).format(date);
}
