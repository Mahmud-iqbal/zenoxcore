// src/lib/auth-client.ts
// Browser-side better-auth client, mounted against the catch-all route in
// src/routes/api/auth/$.tsx.
//
// baseURL must be absolute: APP_ORIGIN resolves per-environment (current
// origin in the browser, BETTER_AUTH_URL on the server). SSR pages read the
// session through src/server/session.ts instead of this client, because a
// server-side fetch cannot see the visitor's cookies.

import { adminClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import { APP_ORIGIN } from '@/lib/env';

export const authClient = createAuthClient({
	baseURL: `${APP_ORIGIN}/api/auth`,
	plugins: [adminClient()],
});
