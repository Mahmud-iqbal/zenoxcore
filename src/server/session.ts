// src/server/session.ts
// Client-safe session server function. The request/cookie mechanics live in
// session-core.server.ts; on the client this compiles to a thin RPC stub.
import { createServerFn } from '@tanstack/react-start';
import type { SessionUser } from '@/lib/auth-types';
import { resolveSession } from './session-core.server';

export const getSession = createServerFn({ method: 'GET' }).handler(
	async (): Promise<SessionUser | null> => resolveSession(),
);
