// src/server/session-core.server.ts
// Server-only session resolution. The `.server.ts` suffix keeps this module
// out of the browser bundle; client code reaches the session through the
// getSession server function in src/server/session.ts.
//
// Forwards better-auth's refreshed Set-Cookie headers so the session cookie
// stays current across server-function calls.
import { getRequest, setResponseHeader } from '@tanstack/react-start/server';
import type { SessionUser } from '@/lib/auth-types';
import { auth } from './auth';

export async function resolveSession(): Promise<SessionUser | null> {
	const result = await auth.api.getSession({
		headers: getRequest().headers,
		returnHeaders: true,
	});

	const cookies = result?.headers?.getSetCookie?.() ?? [];
	if (cookies.length > 0) {
		setResponseHeader('Set-Cookie', cookies);
	}

	const session = result?.response ?? null;
	if (!session) return null;

	return {
		id: String(session.user.id),
		name: session.user.name ?? '',
		email: session.user.email,
		image: session.user.image ?? null,
		emailVerified: Boolean(session.user.emailVerified),
	};
}
