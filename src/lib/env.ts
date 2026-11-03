// src/lib/env.ts
// Client-safe app origin. `import.meta.env.SSR` is statically true on the
// server and false in the browser bundle, so the process.env branch never
// ships to clients.
//
// better-auth validates its baseURL with `new URL()`, so it must be absolute
// in both environments: the current origin in the browser, BETTER_AUTH_URL
// on the server.

function appOrigin(): string {
	if (!import.meta.env.SSR) return window.location.origin;

	const raw = process.env.BETTER_AUTH_URL;
	if (!raw && process.env.NODE_ENV === 'production') {
		throw new Error(
			"BETTER_AUTH_URL must be set to the app's absolute origin in production",
		);
	}

	return new URL(raw ?? 'http://localhost:3000').origin;
}

export const APP_ORIGIN = appOrigin();
