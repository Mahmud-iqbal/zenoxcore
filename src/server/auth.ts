// src/server/auth.ts
// Server-only: mounted at /api/auth/* via src/routes/api/auth/$.tsx.
//
// DB ownership: this pg Pool owns the better-auth tables (user/session/
// account/verification) at runtime. The Prisma contract
// (src/prisma/contract.prisma) owns their DDL — do not point two clients at
// writes for these tables.
import { admin } from 'better-auth/plugins';
import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { Pool } from 'pg';
import { APP_ORIGIN } from '@/lib/env';

if (!process.env.DATABASE_URL) {
	throw new Error('DATABASE_URL is not set');
}

if (!process.env.BETTER_AUTH_SECRET) {
	throw new Error(
		'BETTER_AUTH_SECRET is not set. Generate one with: openssl rand -base64 32',
	);
}

export const auth = betterAuth({
	secret: process.env.BETTER_AUTH_SECRET,
	baseURL: APP_ORIGIN,
	database: new Pool({
		connectionString: process.env.DATABASE_URL,
	}),
	// Google is the only sign-in method. The conditional spread keeps the app
	// booting without credentials; the login page surfaces the failure.
	socialProviders: {
		...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
			? {
					google: {
						clientId: process.env.GOOGLE_CLIENT_ID,
						clientSecret: process.env.GOOGLE_CLIENT_SECRET,
					},
				}
			: {}),
	},
	trustedOrigins: [APP_ORIGIN],
	plugins: [
		// MUST stay last: writes session cookies onto TanStack Start responses.
		admin({
			defaultRole: 'user',
			adminRoles: ['admin'],
		}),
		tanstackStartCookies(),
	],
	advanced: {
		database: {
			// DB-side autoincrement ids, matching the Int @default(autoincrement())
			// columns in the Prisma contract.
			generateId: 'serial',
		},
	},
});
