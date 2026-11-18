import { createServerFn, createServerOnlyFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { auth } from '@/server/auth';

/** Read the Better Auth session from the incoming request, server-side only. */
export const getSession = createServerFn({ method: 'GET' }).handler(
	async () => {
		return auth.api.getSession({ headers: getRequestHeaders() });
	},
);

/** Guard for server functions that expose private data. */
export const requireSession = createServerOnlyFn(async () => {
	const session = await auth.api.getSession({ headers: getRequestHeaders() });
	if (!session) throw new Error('Unauthorized');
	return session;
});
