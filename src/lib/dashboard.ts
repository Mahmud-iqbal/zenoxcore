// src/lib/dashboard.ts
// Client-safe types for the dashboard overview. Server modules map snake_case
// rows onto these shapes so SQL and Date objects never reach the client.
import type { BlogStatus } from '@/lib/blog';
import type { LeadStatus } from '@/lib/lead';

export type DashboardLeadRow = {
	id: number;
	name: string | null;
	companyName: string | null;
	status: LeadStatus;
	createdAt: string;
};

export type DashboardPostRow = {
	id: number;
	title: string;
	status: BlogStatus;
	viewCount: number;
	updatedAt: string;
};

export type DashboardOverview = {
	leads: {
		total: number;
		/** Leads created in the last seven days. */
		last7Days: number;
		byStatus: Record<LeadStatus, number>;
		recent: DashboardLeadRow[];
	};
	blog: {
		total: number;
		totalViews: number;
		byStatus: Record<BlogStatus, number>;
		recent: DashboardPostRow[];
	};
};
