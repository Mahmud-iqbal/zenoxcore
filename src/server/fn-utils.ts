// src/server/fn-utils.ts
// Shared hardening helpers for server functions. Server functions are public
// RPC endpoints: handlers clamp untrusted values and never let driver errors
// or internal details cross the wire.

/** Coerce an untrusted page param to a sane 1..10000 integer. */
export function clampPage(page: unknown): number {
	const n = typeof page === 'number' ? Math.trunc(page) : Number.NaN;
	return Number.isInteger(n) && n >= 1 ? Math.min(n, 10_000) : 1;
}

/** Coerce an untrusted id. Returns 0 for garbage so callers can 404. */
export function clampId(id: unknown): number {
	const n = typeof id === 'number' ? Math.trunc(id) : Number.NaN;
	return Number.isInteger(n) && n >= 1 && n <= 2_147_483_647 ? n : 0;
}

/** Cap a free-text term before it reaches ILIKE clauses. */
export function clampSearchTerm(term: unknown, max = 100): string {
	return typeof term === 'string' ? term.slice(0, max) : '';
}

/** Escape ILIKE metacharacters so user input is treated as literal text. */
export function escapeLike(term: string): string {
	return term.replace(/[\\%_]/g, '\\$&');
}

/**
 * Run DB work behind a catch-all: log the real error server-side and throw a
 * generic message so pg driver details never reach the client.
 */
export async function runSafe<T>(fn: () => Promise<T>): Promise<T> {
	try {
		return await fn();
	} catch (error) {
		console.error('[server-function]', error);
		throw new Error('Request failed');
	}
}
