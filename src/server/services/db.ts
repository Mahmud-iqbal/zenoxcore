import {
	initialServiceCategoryInputs,
	type ServiceCategoryInput,
	type ServiceCategoryRecord,
	serviceCategoryInputSchema,
} from '@/lib/services';
import { q, withTransaction } from '@/server/db';
import { SERVICE_CATALOG_LOCK } from '@/server/db-locks';

type ServiceCategoryRow = {
	id: number;
	slug: string;
	name: string;
	icon_key: string;
	blurb: string;
	outcomes: string[] | null;
	service_groups: unknown;
	sort_order: number;
	created_at: Date | string;
	updated_at: Date | string;
};

const SERVICE_COLUMNS = `
	id, slug, name, icon_key, blurb, outcomes, service_groups, sort_order,
	created_at, updated_at`;
function rowToService(row: ServiceCategoryRow): ServiceCategoryRecord {
	const content = serviceCategoryInputSchema.parse({
		slug: row.slug,
		name: row.name,
		iconKey: row.icon_key,
		blurb: row.blurb,
		outcomes: row.outcomes ?? [],
		groups: row.service_groups,
	});

	return {
		...content,
		id: row.id,
		sortOrder: row.sort_order,
		createdAt: new Date(row.created_at).toISOString(),
		updatedAt: new Date(row.updated_at).toISOString(),
	};
}

async function seedInitialServicesIfEmpty() {
	await withTransaction(async (tx) => {
		await tx.query('SELECT pg_advisory_xact_lock($1)', [SERVICE_CATALOG_LOCK]);
		const existing = await tx.query<{ id: number }>(
			'SELECT id FROM service_category LIMIT 1',
		);
		if (existing.rows.length > 0) return;

		for (const [sortOrder, input] of initialServiceCategoryInputs().entries()) {
			await tx.query(
				`INSERT INTO service_category (
					slug, name, icon_key, blurb, outcomes, service_groups, sort_order
				) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)
				ON CONFLICT (slug) DO NOTHING`,
				[
					input.slug,
					input.name,
					input.iconKey,
					input.blurb,
					input.outcomes,
					JSON.stringify(input.groups),
					sortOrder,
				],
			);
		}
	});
}

export async function listServiceCategories(): Promise<
	ServiceCategoryRecord[]
> {
	const res = await q<ServiceCategoryRow>(
		`SELECT ${SERVICE_COLUMNS}
		 FROM service_category
		 ORDER BY sort_order ASC, id ASC`,
	);
	if (res.rows.length > 0) return res.rows.map(rowToService);

	await seedInitialServicesIfEmpty();
	const seeded = await q<ServiceCategoryRow>(
		`SELECT ${SERVICE_COLUMNS}
		 FROM service_category
		 ORDER BY sort_order ASC, id ASC`,
	);
	return seeded.rows.map(rowToService);
}

export async function getServiceCategoryById(
	id: number,
): Promise<ServiceCategoryRecord | null> {
	await listServiceCategories();
	const res = await q<ServiceCategoryRow>(
		`SELECT ${SERVICE_COLUMNS} FROM service_category WHERE id = $1 LIMIT 1`,
		[id],
	);
	return res.rows[0] ? rowToService(res.rows[0]) : null;
}

export async function createServiceCategory(
	input: ServiceCategoryInput,
): Promise<ServiceCategoryRecord | null> {
	const res = await q<ServiceCategoryRow>(
		`INSERT INTO service_category (
			slug, name, icon_key, blurb, outcomes, service_groups, sort_order
		) VALUES (
			$1, $2, $3, $4, $5, $6::jsonb,
			COALESCE((SELECT max(sort_order) + 1 FROM service_category), 0)
		)
		RETURNING ${SERVICE_COLUMNS}`,
		[
			input.slug,
			input.name,
			input.iconKey,
			input.blurb,
			input.outcomes,
			JSON.stringify(input.groups),
		],
	);
	return res.rows[0] ? rowToService(res.rows[0]) : null;
}

export async function updateServiceCategory(
	id: number,
	input: ServiceCategoryInput,
): Promise<{
	category: ServiceCategoryRecord | null;
	reason?: 'slug-immutable';
}> {
	return withTransaction(async (tx) => {
		await tx.query('SELECT pg_advisory_xact_lock($1)', [SERVICE_CATALOG_LOCK]);
		const existing = await tx.query<{ slug: string }>(
			'SELECT slug FROM service_category WHERE id = $1 LIMIT 1',
			[id],
		);
		if (!existing.rows[0]) return { category: null };
		if (existing.rows[0].slug !== input.slug) {
			return { category: null, reason: 'slug-immutable' };
		}

		const res = await tx.query<ServiceCategoryRow>(
			`UPDATE service_category SET
				name = $2, icon_key = $3, blurb = $4,
				outcomes = $5, service_groups = $6::jsonb, updated_at = now()
			 WHERE id = $1
			 RETURNING ${SERVICE_COLUMNS}`,
			[
				id,
				input.name,
				input.iconKey,
				input.blurb,
				input.outcomes,
				JSON.stringify(input.groups),
			],
		);
		return { category: res.rows[0] ? rowToService(res.rows[0]) : null };
	});
}

export async function deleteServiceCategory(
	id: number,
): Promise<{ deleted: boolean; reason?: 'last' | 'in-use' }> {
	return withTransaction(async (tx) => {
		await tx.query('SELECT pg_advisory_xact_lock($1)', [SERVICE_CATALOG_LOCK]);
		const category = await tx.query<{ slug: string }>(
			'SELECT slug FROM service_category WHERE id = $1 LIMIT 1',
			[id],
		);
		if (!category.rows[0]) return { deleted: false };

		const count = await tx.query<{ count: string }>(
			'SELECT count(*)::text AS count FROM service_category',
		);
		if (Number(count.rows[0]?.count ?? 0) <= 1) {
			return { deleted: false, reason: 'last' };
		}
		const projects = await tx.query<{ count: string }>(
			'SELECT count(*)::text AS count FROM work_project WHERE service_slug = $1',
			[category.rows[0].slug],
		);
		if (Number(projects.rows[0]?.count ?? 0) > 0) {
			return { deleted: false, reason: 'in-use' };
		}

		const result = await tx.query(
			'DELETE FROM service_category WHERE id = $1',
			[id],
		);
		return { deleted: (result.rowCount ?? 0) > 0 };
	});
}
