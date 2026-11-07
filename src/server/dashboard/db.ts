// src/server/dashboard/db.ts
// Server-only aggregate queries for the admin overview. Read-only: DDL is
// owned by src/prisma/contract.prisma.
import { BLOG_STATUSES, parseBlogStatus } from '@/lib/blog';
import type {
	DashboardLeadRow,
	DashboardOverview,
	DashboardPostRow,
} from '@/lib/dashboard';
import { LEAD_STATUSES, parseLeadStatus } from '@/lib/lead';
import { q } from '@/server/db';

type CountRow = { status: string; count: string };
type LeadTotalsRow = { total: string; last_7_days: string };
type BlogTotalsRow = { total: string; total_views: string };
type RecentLeadRow = {
	id: number;
	name: string | null;
	company_name: string | null;
	status: string;
	created_at: Date;
};
type RecentPostRow = {
	id: number;
	title: string;
	status: string;
	view_count: number;
	updated_at: Date;
};

function toInt(value: string | number | null | undefined): number {
	const parsed = Number.parseInt(String(value ?? '0'), 10);
	return Number.isFinite(parsed) ? parsed : 0;
}

/** Builds a fully populated status → count record from grouped rows. */
function statusCounts<T extends string>(
	statuses: readonly T[],
	rows: CountRow[],
): Record<T, number> {
	const counts = Object.fromEntries(
		statuses.map((status) => [status, 0]),
	) as Record<T, number>;

	for (const row of rows) {
		if ((statuses as readonly string[]).includes(row.status)) {
			counts[row.status as T] = toInt(row.count);
		}
	}

	return counts;
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
	const [
		leadTotalsRes,
		leadStatusRes,
		recentLeadsRes,
		blogTotalsRes,
		blogStatusRes,
		recentPostsRes,
	] = await Promise.all([
		q<LeadTotalsRow>(
			`SELECT
				count(*)::text AS total,
				count(*) FILTER (
					WHERE created_at >= now() - interval '7 days'
				)::text AS last_7_days
			 FROM lead`,
		),
		q<CountRow>(
			`SELECT status, count(*)::text AS count FROM lead GROUP BY status`,
		),
		q<RecentLeadRow>(
			`SELECT id, name, company_name, status, created_at
			 FROM lead
			 ORDER BY created_at DESC, id DESC
			 LIMIT 5`,
		),
		q<BlogTotalsRow>(
			`SELECT
				count(*)::text AS total,
				COALESCE(sum(view_count), 0)::text AS total_views
			 FROM blog_post`,
		),
		q<CountRow>(
			`SELECT status, count(*)::text AS count
			 FROM blog_post
			 GROUP BY status`,
		),
		q<RecentPostRow>(
			`SELECT id, title, status, view_count, updated_at
			 FROM blog_post
			 ORDER BY COALESCE(published_at, updated_at) DESC, id DESC
			 LIMIT 5`,
		),
	]);

	const leadTotals = leadTotalsRes.rows[0];
	const blogTotals = blogTotalsRes.rows[0];

	const recentLeads: DashboardLeadRow[] = recentLeadsRes.rows.map((row) => ({
		id: row.id,
		name: row.name,
		companyName: row.company_name,
		status: parseLeadStatus(row.status) ?? 'new',
		createdAt: new Date(row.created_at).toISOString(),
	}));

	const recentPosts: DashboardPostRow[] = recentPostsRes.rows.map((row) => ({
		id: row.id,
		title: row.title,
		status: parseBlogStatus(row.status) ?? 'draft',
		viewCount: row.view_count ?? 0,
		updatedAt: new Date(row.updated_at).toISOString(),
	}));

	return {
		leads: {
			total: toInt(leadTotals?.total),
			last7Days: toInt(leadTotals?.last_7_days),
			byStatus: statusCounts(LEAD_STATUSES, leadStatusRes.rows),
			recent: recentLeads,
		},
		blog: {
			total: toInt(blogTotals?.total),
			totalViews: toInt(blogTotals?.total_views),
			byStatus: statusCounts(BLOG_STATUSES, blogStatusRes.rows),
			recent: recentPosts,
		},
	};
}
