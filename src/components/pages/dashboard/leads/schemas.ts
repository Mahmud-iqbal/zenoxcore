import { z } from 'zod';

export const LEAD_STATUS_VALUES = [
	'new',
	'contacted',
	'qualified',
	'proposal',
	'won',
	'lost',
] as const;

export const LEAD_SOURCE_VALUES = [
	'referral',
	'linkedin',
	'facebook',
	'instagram',
	'google',
	'event',
	'cold_outreach',
	'website',
	'other',
] as const;

export const FOLLOW_UP_KIND_VALUES = [
	'call',
	'email',
	'whatsapp',
	'meeting',
	'note',
	'status_change',
] as const;

export const LEAD_STATUS_LABELS: Record<
	(typeof LEAD_STATUS_VALUES)[number],
	string
> = {
	new: 'New',
	contacted: 'Contacted',
	qualified: 'Qualified',
	proposal: 'Proposal',
	won: 'Won',
	lost: 'Lost',
};

export const LEAD_SOURCE_LABELS: Record<
	(typeof LEAD_SOURCE_VALUES)[number],
	string
> = {
	referral: 'Referral',
	linkedin: 'LinkedIn',
	facebook: 'Facebook',
	instagram: 'Instagram',
	google: 'Google',
	event: 'Event',
	cold_outreach: 'Cold outreach',
	website: 'Website',
	other: 'Other',
};

export const FOLLOW_UP_KIND_LABELS: Record<
	(typeof FOLLOW_UP_KIND_VALUES)[number],
	string
> = {
	call: 'Call',
	email: 'Email',
	whatsapp: 'WhatsApp',
	meeting: 'Meeting',
	note: 'Note',
	status_change: 'Status change',
};

const optionalText = (max: number) => z.string().trim().max(max);

const optionalUrl = z
	.string()
	.trim()
	.refine((value) => value === '' || /^https?:\/\//i.test(value), {
		message: 'Enter a valid URL starting with http:// or https://.',
	});

const optionalEmail = z
	.string()
	.trim()
	.refine((value) => value === '' || z.email().safeParse(value).success, {
		message: 'Enter a valid email address.',
	});

const optionalDate = z
	.string()
	.trim()
	.refine((value) => value === '' || !Number.isNaN(Date.parse(value)), {
		message: 'Enter a valid date.',
	});

const tags = z
	.array(z.string())
	.transform((items) => items.map((item) => item.trim()).filter(Boolean));

export const leadSchema = z.object({
	name: optionalText(120),
	company: optionalText(120),
	email: optionalEmail,
	phone: optionalText(40),
	whatsapp: optionalText(40),
	website: optionalUrl,
	linkedin: optionalUrl,
	facebook: optionalUrl,
	instagram: optionalUrl,
	x: optionalUrl,
	source: z.enum(LEAD_SOURCE_VALUES),
	sourceDetail: optionalText(120),
	service: optionalText(120),
	budget: optionalText(80),
	status: z.enum(LEAD_STATUS_VALUES),
	estimatedValue: optionalText(80),
	nextFollowUpAt: optionalDate,
	lastContactedAt: optionalDate,
	notes: optionalText(5000),
	tags: tags.pipe(z.array(z.string().max(40)).max(12)),
});

export type LeadFormValues = z.infer<typeof leadSchema>;

export const emptyLeadValues: LeadFormValues = {
	name: '',
	company: '',
	email: '',
	phone: '',
	whatsapp: '',
	website: '',
	linkedin: '',
	facebook: '',
	instagram: '',
	x: '',
	source: 'other',
	sourceDetail: '',
	service: '',
	budget: '',
	status: 'new',
	estimatedValue: '',
	nextFollowUpAt: '',
	lastContactedAt: '',
	notes: '',
	tags: [],
};

export const followUpSchema = z.object({
	kind: z.enum(FOLLOW_UP_KIND_VALUES),
	note: optionalText(2000),
	occurredAt: optionalDate,
	nextFollowUpAt: optionalDate,
});

export type FollowUpFormValues = z.infer<typeof followUpSchema>;

export const emptyFollowUpValues: FollowUpFormValues = {
	kind: 'note',
	note: '',
	occurredAt: '',
	nextFollowUpAt: '',
};
