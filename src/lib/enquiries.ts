export const ENQUIRY_STATUSES = [
	'new',
	'contacted',
	'qualified',
	'closed',
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
	new: 'New',
	contacted: 'Contacted',
	qualified: 'Qualified',
	closed: 'Closed',
};
