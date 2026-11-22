import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { auth } from '@/server/auth';

/** Read the Better Auth session from the incoming request, server-side only. */
export const getSession = createServerFn({ method: 'GET' }).handler(
	async () => {
		return auth.api.getSession({ headers: getRequestHeaders() });
	},
);

/**
 * Guard for server functions that expose private data. Being signed in is not
 * enough: only the single configured admin identity may pass. The registration
 * lock in auth.ts currently prevents other accounts from being created, but a
 * stale session or an out-of-band user row must not grant dashboard access.
 */
export const requireSession = createServerOnlyFn(async () => {
	const session = await auth.api.getSession({ headers: getRequestHeaders() });
	if (!session) throw new Error('Unauthorized');

	const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
	if (!adminEmail) throw new Error('ADMIN_EMAIL is not configured');
	if (session.user.email.toLowerCase() !== adminEmail) {
		throw new Error('Unauthorized');
	}
	return session;
});
