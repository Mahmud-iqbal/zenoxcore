// src/server/leads/db.ts
// Server-only data access for the `lead` table. DDL is owned by
// src/prisma/contract.prisma; this module only runs queries and mutations.
//
// Rows map onto the client-safe types in src/lib/lead.ts, so SQL never leaks
// into routes or components and dates cross the boundary as ISO strings.
import type {
	Lead,
	LeadCreateInput,
	LeadList,
	LeadSort,
	LeadSortDirection,
	LeadStatus,
	LeadUpdateInput,
} from '@/lib/lead';
import { parseLeadStatus } from '@/lib/lead';
import { q } from '@/server/db';
import { escapeLike } from '@/server/fn-utils';

type LeadRow = {
	id: number;
	name: string | null;
	occupation: string | null;
	company_name: string | null;
	website_url: string | null;
	socials: unknown;
	phone: string | null;
	email: string | null;
	whatsapp: string | null;
	address: string | null;
	notes: string | null;
	source: string | null;
	status: string;
	created_at: Date;
	updated_at: Date;
};

const LEAD_COLUMNS = `
	id, name, occupation, company_name, website_url, socials, phone, email,
	whatsapp, address, notes, source, status, created_at, updated_at`;

function parseSocials(value: unknown): Record<string, string> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		return {};
	}
	return Object.fromEntries(
		Object.entries(value).filter(
			(entry): entry is [string, string] => typeof entry[1] === 'string',
		),
	);
}

function rowToLead(row: LeadRow): Lead {
	return {
		id: row.id,
		name: row.name,
		occupation: row.occupation,
		companyName: row.company_name,
		websiteUrl: row.website_url,
		socials: parseSocials(row.socials),
		phone: row.phone,
		email: row.email,
		whatsapp: row.whatsapp,
		address: row.address,
		notes: row.notes,
		source: row.source,
		status: parseLeadStatus(row.status) ?? 'new',
		createdAt: new Date(row.created_at).toISOString(),
		updatedAt: new Date(row.updated_at).toISOString(),
	};
}

const SORT_COLUMNS: Record<LeadSort, string> = {
	createdAt: 'created_at',
	name: 'name',
	companyName: 'company_name',
	status: 'status',
};

export async function listLeads(options: {
	search?: string;
	status?: LeadStatus;
	sortBy?: LeadSort;
	sortDir?: LeadSortDirection;
	page?: number;
	perPage?: number;
}): Promise<LeadList> {
	const page = Math.max(1, options.page ?? 1);
	const perPage = Math.min(50, Math.max(1, options.perPage ?? 25));
	const sortBy = options.sortBy ?? 'createdAt';
	const sortDir = options.sortDir ?? (sortBy === 'createdAt' ? 'desc' : 'asc');
	const sortColumn = SORT_COLUMNS[sortBy];
	// Nulls last keeps unnamed/unaffiliated leads at the bottom either way.
	const nullsOrder = sortBy === 'createdAt' ? '' : ' NULLS LAST';

	// Filters are rebuilt per query so count and page placeholders can never
	// drift apart. The page query reserves $1/$2 for LIMIT/OFFSET.
	type Filter = { sql: (index: number) => string; value: unknown };
	const filters: Filter[] = [];
	if (options.status) {
		filters.push({
			sql: (index) => `status = $${index}`,
			value: options.status,
		});
	}
	const search = options.search?.trim();
	if (search) {
		filters.push({
			sql: (index) =>
				`(name ILIKE $${index} ESCAPE '\\' OR email ILIKE $${index} ESCAPE '\\' OR company_name ILIKE $${index} ESCAPE '\\' OR phone ILIKE $${index} ESCAPE '\\' OR notes ILIKE $${index} ESCAPE '\\')`,
			value: `%${escapeLike(search)}%`,
		});
	}

	const whereFor = (start: number) => ({
		sql:
			filters.length > 0
				? `WHERE ${filters.map((filter, i) => filter.sql(start + i)).join(' AND ')}`
				: '',
		params: filters.map((filter) => filter.value),
	});

	const countWhere = whereFor(1);
	const totalRes = await q<{ count: string }>(
		`SELECT count(*)::text AS count FROM lead ${countWhere.sql}`,
		countWhere.params,
	);
	const total = Number.parseInt(totalRes.rows[0]?.count ?? '0', 10);
	const totalPages = Math.max(1, Math.ceil(total / perPage));

	const pageWhere = whereFor(3);
	const direction = sortDir === 'asc' ? 'ASC' : 'DESC';
	const res = await q<LeadRow>(
		`SELECT ${LEAD_COLUMNS} FROM lead ${pageWhere.sql}
		 ORDER BY ${sortColumn} ${direction}${nullsOrder}, id ${direction}
		 LIMIT $1 OFFSET $2`,
		[perPage, (page - 1) * perPage, ...pageWhere.params],
	);

	return {
		items: res.rows.map(rowToLead),
		total,
		page,
		perPage,
		totalPages,
	};
}

export async function getLeadById(id: number): Promise<Lead | null> {
	const res = await q<LeadRow>(
		`SELECT ${LEAD_COLUMNS} FROM lead WHERE id = $1 LIMIT 1`,
		[id],
	);
	return res.rows[0] ? rowToLead(res.rows[0]) : null;
}

export async function createLead(input: LeadCreateInput): Promise<Lead | null> {
	const res = await q<LeadRow>(
		`INSERT INTO lead (
			name, occupation, company_name, website_url, socials, phone, email,
			whatsapp, address, source, status, notes, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, now()
		) RETURNING ${LEAD_COLUMNS}`,
		[
			input.name ?? null,
			input.occupation ?? null,
			input.companyName ?? null,
			input.websiteUrl ?? null,
			JSON.stringify(input.socials),
			input.phone ?? null,
			input.email ?? null,
			input.whatsapp ?? null,
			input.address ?? null,
			input.source ?? null,
			input.status,
			input.notes ?? null,
		],
	);
	return res.rows[0] ? rowToLead(res.rows[0]) : null;
}

export type LeadPatch = Partial<Omit<LeadUpdateInput, 'id'>>;

const LEAD_UPDATE_COLUMNS = {
	name: 'name',
	occupation: 'occupation',
	companyName: 'company_name',
	websiteUrl: 'website_url',
	socials: 'socials',
	phone: 'phone',
	email: 'email',
	whatsapp: 'whatsapp',
	address: 'address',
	source: 'source',
	status: 'status',
	notes: 'notes',
} satisfies Record<keyof LeadPatch, string>;

export async function updateLead(
	id: number,
	patch: LeadPatch,
): Promise<Lead | null> {
	const sets: string[] = [];
	const params: unknown[] = [id];
	let index = 1;
	const bind = (value: unknown) => {
		params.push(value);
		index += 1;
		return `$${index}`;
	};

	for (const key of Object.keys(patch) as Array<keyof LeadPatch>) {
		const value = patch[key];
		if (value !== undefined) {
			const column = LEAD_UPDATE_COLUMNS[key];
			const dbValue = key === 'socials' ? JSON.stringify(value) : value;
			sets.push(`${column} = ${bind(dbValue)}`);
		}
	}

	// `@onUpdate(now())` is Prisma-client behaviour, not a database trigger,
	// so raw SQL has to stamp the timestamp itself.
	sets.push('updated_at = now()');

	const res = await q<LeadRow>(
		`UPDATE lead SET ${sets.join(', ')} WHERE id = $1
		 RETURNING ${LEAD_COLUMNS}`,
		params,
	);
	return res.rows[0] ? rowToLead(res.rows[0]) : null;
}

export async function deleteLead(id: number): Promise<boolean> {
	const res = await q('DELETE FROM lead WHERE id = $1', [id]);
	return (res.rowCount ?? 0) > 0;
}
