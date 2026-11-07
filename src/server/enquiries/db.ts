import type { ContactFormValues } from '@/lib/contact';
import type { EnquiryStatus } from '@/lib/enquiries';
import { q } from '@/server/db';

export type ContactEnquiry = {
	id: number;
	name: string;
	email: string;
	company: string | null;
	projectType: string | null;
	serviceSlug: string | null;
	serviceName: string | null;
	budget: string | null;
	message: string;
	consentAt: string;
	status: EnquiryStatus;
	createdAt: string;
};

type ContactEnquiryRow = {
	id: number;
	name: string;
	email: string;
	company: string | null;
	project_type: string | null;
	service_slug: string | null;
	service_name: string | null;
	budget: string | null;
	message: string;
	consent_at: Date | string;
	status: EnquiryStatus;
	created_at: Date | string;
};

const ENQUIRY_COLUMNS = `
	id, name, email, company, project_type, service_slug, service_name,
	budget, message, consent_at,
	status, created_at`;

function rowToEnquiry(row: ContactEnquiryRow): ContactEnquiry {
	return {
		id: row.id,
		name: row.name,
		email: row.email,
		company: row.company,
		projectType: row.project_type,
		serviceSlug: row.service_slug,
		serviceName: row.service_name,
		budget: row.budget,
		message: row.message,
		consentAt:
			row.consent_at instanceof Date
				? row.consent_at.toISOString()
				: new Date(row.consent_at).toISOString(),
		status: row.status,
		createdAt:
			row.created_at instanceof Date
				? row.created_at.toISOString()
				: new Date(row.created_at).toISOString(),
	};
}

export async function createContactEnquiry(
	input: ContactFormValues,
): Promise<ContactEnquiry | null> {
	let serviceName: string | null = null;
	if (input.serviceSlug) {
		const service = await q<{ name: string }>(
			'SELECT name FROM service_category WHERE slug = $1 LIMIT 1',
			[input.serviceSlug],
		);
		serviceName = service.rows[0]?.name ?? null;
		if (!serviceName)
			throw new Error('Selected service is no longer available.');
	}

	const result = await q<ContactEnquiryRow>(
		`INSERT INTO contact_enquiry (
			name, email, company, project_type, service_slug, service_name,
			budget, message, consent
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING ${ENQUIRY_COLUMNS}`,
		[
			input.name,
			input.email,
			input.company?.trim() || null,
			input.projectType ?? null,
			input.serviceSlug || null,
			serviceName,
			input.budget ?? null,
			input.message,
			input.consent,
		],
	);
	return result.rows[0] ? rowToEnquiry(result.rows[0]) : null;
}

export async function listContactEnquiries(options: {
	page: number;
	perPage?: number;
}): Promise<{
	items: ContactEnquiry[];
	total: number;
	page: number;
	perPage: number;
	totalPages: number;
}> {
	const perPage = Math.min(50, Math.max(1, options.perPage ?? 25));
	const totalResult = await q<{ count: string }>(
		'SELECT count(*)::text AS count FROM contact_enquiry',
	);
	const total = Number.parseInt(totalResult.rows[0]?.count ?? '0', 10);
	const totalPages = Math.max(1, Math.ceil(total / perPage));
	const page = Math.min(Math.max(1, options.page), totalPages);
	const result = await q<ContactEnquiryRow>(
		`SELECT ${ENQUIRY_COLUMNS} FROM contact_enquiry
		 ORDER BY created_at DESC, id DESC
		 LIMIT $1 OFFSET $2`,
		[perPage, (page - 1) * perPage],
	);

	return {
		items: result.rows.map(rowToEnquiry),
		total,
		page,
		perPage,
		totalPages,
	};
}

export async function updateContactEnquiryStatus(
	id: number,
	status: EnquiryStatus,
): Promise<boolean> {
	const result = await q(
		'UPDATE contact_enquiry SET status = $2 WHERE id = $1',
		[id, status],
	);
	return (result.rowCount ?? 0) > 0;
}

export async function deleteContactEnquiry(id: number): Promise<boolean> {
	const result = await q('DELETE FROM contact_enquiry WHERE id = $1', [id]);
	return (result.rowCount ?? 0) > 0;
}
