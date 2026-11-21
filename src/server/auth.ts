import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { db } from './db';
import { trustedProxies } from './rate-limit';

const appUrl = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000';
const appOrigin = (() => {
	try {
		return new URL(appUrl).origin;
	} catch {
		return 'http://localhost:3000';
	}
})();

/** The only identity allowed to exist. Nothing else can register. */
const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

export const auth = betterAuth({
	database: prismaAdapter(db, {
		provider: 'postgresql',
	}),

	emailAndPassword: {
		enabled: true,
		requireEmailVerification: false,
	},

	user: {
		validateUserInfo: ({ user, source }) => {
			if (
				source.action === 'create-user' &&
				user.email?.toLowerCase() !== adminEmail
			) {
				return {
					error: 'registration_disabled',
					errorDescription: 'Registration is disabled.',
				};
			}
		},
	},

	account: {
		accountLinking: {
			enabled: false,
		},
	},

	rateLimit: {
		enabled: true,
		window: 60,
		max: 100,
	},
	trustedOrigins: [appOrigin],
	advanced: {
		ipAddress: trustedProxies.length > 0 ? { trustedProxies } : {},
	},

	plugins: [tanstackStartCookies()],
});
