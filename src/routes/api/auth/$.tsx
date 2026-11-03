import { createFileRoute } from '@tanstack/react-router';
import { auth } from '@/server/auth';

/**
 * better-auth catch-all: forwards every /api/auth/* request (sign-in,
 * callback, sign-out, session reads) to its web-standard handler.
 */
export const Route = createFileRoute('/api/auth/$')({
	server: {
		handlers: {
			GET: ({ request }) => auth.handler(request),
			POST: ({ request }) => auth.handler(request),
		},
	},
});
