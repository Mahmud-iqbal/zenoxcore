// src/server/work/db.ts
// Server-only data access for the `work_project` table. DDL is owned by
// src/prisma/contract.prisma; this module only runs queries and mutations.
//
// snake_case rows map onto the client-safe types in src/lib/work.ts, so SQL
// never leaks into routes or components and dates cross the boundary as ISO
// strings.
import type { WorkProject, WorkProjectInput } from '@/lib/work';
import { q, withTransaction } from '@/server/db';
import { SERVICE_CATALOG_LOCK } from '@/server/db-locks';

type WorkProjectRow = {
	id: number;
	title: string;
	category: string;
	service_slug: string;
	summary: string;
	challenge: string;
	solution: string;
	result: string;
	tags: string[] | null;
	featured: boolean;
	image: string | null;
	created_at: Date;
	updated_at: Date;
};

const WORK_COLUMNS = `
	id, title, category, service_slug, summary, challenge, solution, result,
	tags, featured, image, created_at, updated_at`;

function rowToProject(row: WorkProjectRow): WorkProject {
	return {
		id: row.id,
		title: row.title,
		category: row.category,
		serviceSlug: row.service_slug,
		summary: row.summary,
		challenge: row.challenge,
		solution: row.solution,
		result: row.result,
		tags: row.tags ?? [],
		featured: Boolean(row.featured),
		image: row.image,
		createdAt: new Date(row.created_at).toISOString(),
		updatedAt: new Date(row.updated_at).toISOString(),
	};
}

export async function listWorkProjects(): Promise<WorkProject[]> {
	const res = await q<WorkProjectRow>(
		`SELECT ${WORK_COLUMNS}
		 FROM work_project
		 ORDER BY featured DESC, created_at DESC, id DESC`,
	);
	return res.rows.map(rowToProject);
}

export async function getWorkProjectById(
	id: number,
): Promise<WorkProject | null> {
	const res = await q<WorkProjectRow>(
		`SELECT ${WORK_COLUMNS} FROM work_project WHERE id = $1 LIMIT 1`,
		[id],
	);
	return res.rows[0] ? rowToProject(res.rows[0]) : null;
}

export async function createWorkProject(
	input: WorkProjectInput,
): Promise<{ project: WorkProject | null; reason?: 'service-not-found' }> {
	return withTransaction(async (tx) => {
		await tx.query('SELECT pg_advisory_xact_lock($1)', [SERVICE_CATALOG_LOCK]);
		const service = await tx.query<{ slug: string }>(
			'SELECT slug FROM service_category WHERE slug = $1 LIMIT 1',
			[input.serviceSlug],
		);
		if (!service.rows[0]) {
			return { project: null, reason: 'service-not-found' };
		}

		if (input.featured) {
			await tx.query(
				'UPDATE work_project SET featured = false WHERE featured = true',
			);
		}
		const res = await tx.query<WorkProjectRow>(
			`INSERT INTO work_project (
				title, category, service_slug, summary, challenge, solution, result,
				tags, featured, image, updated_at
			) VALUES (
				$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now()
			) RETURNING ${WORK_COLUMNS}`,
			[
				input.title,
				input.category,
				input.serviceSlug,
				input.summary,
				input.challenge,
				input.solution,
				input.result,
				input.tags,
				input.featured,
				input.image ?? null,
			],
		);
		return { project: res.rows[0] ? rowToProject(res.rows[0]) : null };
	});
}

export async function updateWorkProject(
	id: number,
	input: WorkProjectInput,
): Promise<{ project: WorkProject | null; reason?: 'service-not-found' }> {
	return withTransaction(async (tx) => {
		await tx.query('SELECT pg_advisory_xact_lock($1)', [SERVICE_CATALOG_LOCK]);
		const service = await tx.query<{ slug: string }>(
			'SELECT slug FROM service_category WHERE slug = $1 LIMIT 1',
			[input.serviceSlug],
		);
		if (!service.rows[0]) {
			return { project: null, reason: 'service-not-found' };
		}

		if (input.featured) {
			await tx.query(
				'UPDATE work_project SET featured = false WHERE featured = true AND id != $1',
				[id],
			);
		}
		// `@onUpdate(now())` is Prisma-client behaviour, not a database trigger,
		// so raw SQL has to stamp the timestamp itself.
		const res = await tx.query<WorkProjectRow>(
			`UPDATE work_project SET
				title = $2, category = $3, service_slug = $4, summary = $5,
				challenge = $6, solution = $7, result = $8, tags = $9,
				featured = $10, image = $11, updated_at = now()
			 WHERE id = $1
			 RETURNING ${WORK_COLUMNS}`,
			[
				id,
				input.title,
				input.category,
				input.serviceSlug,
				input.summary,
				input.challenge,
				input.solution,
				input.result,
				input.tags,
				input.featured,
				input.image ?? null,
			],
		);
		return { project: res.rows[0] ? rowToProject(res.rows[0]) : null };
	});
}

export async function deleteWorkProject(id: number): Promise<boolean> {
	const res = await q('DELETE FROM work_project WHERE id = $1', [id]);
	return (res.rowCount ?? 0) > 0;
}
