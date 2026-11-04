import { createServerFn } from '@tanstack/react-start';
import { getSessionFromRequest } from '@/server/auth';

// for client side validation
export const getSession = createServerFn({ method: 'GET' }).handler(() =>
	getSessionFromRequest(),
);

// for server side validation
export const ensureSession = createServerFn({ method: 'GET' }).handler(
	async () => {
		const session = await getSessionFromRequest();

		if (!session) {
			throw new Error('Unauthorized');
		}

		return session;
	},
);
