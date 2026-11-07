// src/lib/lead.ts
// Client-safe lead domain types and pure helpers. Server modules map the
// snake_case `lead` columns onto these types before they reach the client.
import { z } from 'zod';

export const LEAD_STATUSES = [
	'new',
	'contacted',
	'qualified',
	'proposal',
	'won',
	'lost',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export function parseLeadStatus(value: unknown): LeadStatus | undefined {
	return typeof value === 'string' &&
		(LEAD_STATUSES as readonly string[]).includes(value)
		? (value as LeadStatus)
		: undefined;
}

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
	new: 'New',
	contacted: 'Contacted',
	qualified: 'Qualified',
	proposal: 'Proposal',
	won: 'Won',
	lost: 'Lost',
};

export const LEAD_SORT_KEYS = [
	'createdAt',
	'name',
	'companyName',
	'status',
] as const;

export type LeadSort = (typeof LEAD_SORT_KEYS)[number];

export function parseLeadSort(value: unknown): LeadSort | undefined {
	return typeof value === 'string' &&
		(LEAD_SORT_KEYS as readonly string[]).includes(value)
		? (value as LeadSort)
		: undefined;
}

export type LeadSortDirection = 'asc' | 'desc';

export function parseLeadSortDirection(
	value: unknown,
): LeadSortDirection | undefined {
	return value === 'asc' || value === 'desc' ? value : undefined;
}

export function defaultLeadSortDirection(sort: LeadSort): LeadSortDirection {
	return sort === 'createdAt' ? 'desc' : 'asc';
}

export type Lead = {
	id: number;
	name: string | null;
	occupation: string | null;
	companyName: string | null;
	websiteUrl: string | null;
	/** Free-form label → URL map stored in the `socials` JSONB column. */
	socials: Record<string, string>;
	phone: string | null;
	email: string | null;
	whatsapp: string | null;
	address: string | null;
	notes: string | null;
	source: string | null;
	status: LeadStatus;
	createdAt: string;
	updatedAt: string;
};

export type LeadList = {
	items: Lead[];
	total: number;
	page: number;
	perPage: number;
	totalPages: number;
};

export function leadTitle(lead: Lead): string {
	return lead.name ?? lead.email ?? `Lead #${lead.id}`;
}

export function leadSubtitle(lead: Lead): string {
	const parts = [lead.occupation, lead.companyName].filter(Boolean);
	return parts.length > 0 ? parts.join(' · ') : 'No occupation or company';
}

/* ----------------------------- validation ------------------------------ */

const optionalText = (max: number) =>
	z.preprocess((value) => {
		if (typeof value !== 'string') return value;
		const trimmed = value.trim();
		return trimmed === '' ? null : trimmed;
	}, z.string().max(max).nullish());

const optionalEmail = z.preprocess((value) => {
	if (typeof value !== 'string') return value;
	const trimmed = value.trim();
	return trimmed === '' ? null : trimmed;
}, z.string().max(320).pipe(z.email('Enter a valid email address.')).nullish());

const optionalHttpUrl = z.preprocess(
	(value) => {
		if (typeof value !== 'string') return value;
		const trimmed = value.trim();
		return trimmed === '' ? null : trimmed;
	},
	z
		.string()
		.max(2048)
		.refine(
			(value) => /^https?:\/\/\S+$/i.test(value),
			'Must be a valid http(s) URL',
		)
		.nullish(),
);

/** label → URL map; blank labels/URLs are dropped before validation. */
function normalizeSocials(value: unknown): unknown {
	if (value === null || value === undefined) return {};
	if (typeof value !== 'object' || Array.isArray(value)) return value;
	const entries = Object.entries(value as Record<string, unknown>)
		.map(
			([label, url]) =>
				[
					label.trim().toLowerCase(),
					typeof url === 'string' ? url.trim() : url,
				] as const,
		)
		.filter(
			([label, url]) => label !== '' && typeof url === 'string' && url !== '',
		);
	return Object.fromEntries(entries);
}

const socialsRecordSchema = z.record(
	z.string().min(1, 'Social label is required.').max(40),
	z
		.string()
		.max(2048)
		.refine(
			(value) => /^https?:\/\/\S+$/i.test(value),
			'Social links must be valid http(s) URLs',
		),
);

const socialsSchema = z.preprocess(normalizeSocials, socialsRecordSchema);

const optionalSocialsSchema = z.preprocess(
	(value) => (value === undefined ? undefined : normalizeSocials(value)),
	socialsRecordSchema.optional(),
);

/** Admin edits are full-row updates; omitted fields stay unchanged. */
export const leadUpdateSchema = z.object({
	id: z.number().int().positive(),
	name: optionalText(200),
	occupation: optionalText(150),
	companyName: optionalText(200),
	websiteUrl: optionalHttpUrl,
	socials: optionalSocialsSchema,
	phone: optionalText(40),
	email: optionalEmail,
	whatsapp: optionalText(40),
	address: optionalText(2000),
	source: optionalText(40),
	status: z.enum(LEAD_STATUSES),
	notes: optionalText(20_000),
});

export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

/** Manual entry: reject a lead with nothing that identifies who it is. */
export const leadCreateSchema = leadUpdateSchema
	.omit({ id: true })
	.extend({ socials: socialsSchema })
	.refine(
		(value) =>
			Boolean(
				value.name ||
					value.companyName ||
					value.email ||
					value.phone ||
					value.whatsapp ||
					value.websiteUrl,
			),
		{
			message:
				'Add at least a name, company, email, phone, WhatsApp, or website.',
			path: ['name'],
		},
	);

export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
