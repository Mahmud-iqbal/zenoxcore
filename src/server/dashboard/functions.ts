// src/server/dashboard/functions.ts
// Server-function boundary for the admin overview. The route guard is not
// enough on its own: this is a public RPC endpoint, so the handler re-checks
// the admin session before returning aggregate data.
import { createServerFn } from '@tanstack/react-start';
import type { DashboardOverview } from '@/lib/dashboard';
import { requireAdmin } from '@/server/auth';
import { getDashboardOverview } from '@/server/dashboard/db';
import { runSafe } from '@/server/fn-utils';

export const getDashboardOverviewFn = createServerFn({
	method: 'GET',
}).handler(async (): Promise<DashboardOverview> => {
	await requireAdmin();
	return runSafe(() => getDashboardOverview());
});
