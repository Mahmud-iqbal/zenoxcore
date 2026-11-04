// src/server/db.ts
// Server-only PostgreSQL access.
//
// DDL is owned by the Prisma contract (src/prisma/contract.prisma). Runtime
// queries use pg directly: better-auth owns its tables through this same pool
// (src/server/auth.ts), and the blog layer queries the blog_* tables here.
// One pool per process keeps connection counts predictable.
import 'dotenv/config';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool {
	if (pool) return pool;

	if (!process.env.DATABASE_URL) {
		throw new Error('DATABASE_URL is not set');
	}

	pool = new Pool({
		connectionString: process.env.DATABASE_URL,
		max: 10,
		connectionTimeoutMillis: 5_000,
	});
	pool.on('error', (error) => {
		console.error('[db] idle client error:', error.message);
	});
	return pool;
}

/** Thin query helper so call sites stay terse and uniformly awaited. */
export function q<T extends QueryResultRow>(
	text: string,
	params?: unknown[],
): Promise<QueryResult<T>> {
	return getPool().query<T>(text, params);
}

type Transaction = {
	query: <T extends QueryResultRow>(
		text: string,
		params?: unknown[],
	) => Promise<QueryResult<T>>;
};

/**
 * Run multi-statement work atomically: BEGIN → fn(tx) → COMMIT, with
 * ROLLBACK + rethrow on failure. Used where a write spans several
 * statements (e.g. a slug rename plus its redirect row).
 */
export async function withTransaction<T>(
	fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
	const client = await getPool().connect();
	try {
		await client.query('BEGIN');
		const result = await fn(client);
		await client.query('COMMIT');
		return result;
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
}
