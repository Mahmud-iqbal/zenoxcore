import { createFileRoute, redirect } from '@tanstack/react-router';
import { LoginPage } from '@/components/pages/auth/login';
import { getSession } from '@/lib/auth.functions';

/** Only same-origin absolute paths, so `?redirect=` cannot bounce off-site. */
function safeRedirect(value: unknown): string | undefined {
	if (
		typeof value !== 'string' ||
		!value.startsWith('/') ||
		value.startsWith('//')
	) {
		return undefined;
	}
	return value;
}

export const Route = createFileRoute('/__public/login')({
	validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
		redirect: safeRedirect(search.redirect),
	}),
	beforeLoad: async () => {
		if (await getSession()) throw redirect({ to: '/dashboard' });
	},
	component: LoginRoute,
	head: () => ({
		meta: [
			{ title: 'Sign in | ZenoxCore' },
			{ name: 'robots', content: 'noindex' },
		],
	}),
});

function LoginRoute() {
	const { redirect: redirectTo } = Route.useSearch();
	return <LoginPage redirectTo={redirectTo} />;
}
