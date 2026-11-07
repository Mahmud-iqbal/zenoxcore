// src/server/leads/functions.ts
// Server-function boundary for the admin lead workspace (list, read, create,
// update, delete). The dashboard route guard is not enough on its own: every
// handler is a public RPC endpoint, so each re-checks an admin better-auth
// session with requireAdmin().
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { Lead, LeadList } from '@/lib/lead';
import {
	leadCreateSchema,
	leadUpdateSchema,
	parseLeadSort,
	parseLeadSortDirection,
	parseLeadStatus,
} from '@/lib/lead';
import { requireAdmin } from '@/server/auth';
import {
	clampId,
	clampPage,
	clampSearchTerm,
	runSafe,
} from '@/server/fn-utils';
import {
	createLead,
	deleteLead,
	getLeadById,
	listLeads,
	updateLead,
} from '@/server/leads/db';

export const listLeadsFn = createServerFn({ method: 'GET' })
	.validator(
		(input: {
			search?: string;
			status?: string;
			sortBy?: string;
			sortDir?: string;
			page?: number;
		}) => input,
	)
	.handler(async ({ data }): Promise<LeadList> => {
		await requireAdmin();
		const sortBy = parseLeadSort(data.sortBy) ?? 'createdAt';
		const sortDir =
			parseLeadSortDirection(data.sortDir) ??
			(sortBy === 'createdAt' ? 'desc' : 'asc');
		return runSafe(() =>
			listLeads({
				search: clampSearchTerm(data.search),
				status: parseLeadStatus(data.status),
				sortBy,
				sortDir,
				page: clampPage(data.page),
			}),
		);
	});

export const getLeadFn = createServerFn({ method: 'GET' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<Lead | null> => {
		await requireAdmin();
		return runSafe(() => getLeadById(clampId(data.id)));
	});

export const createLeadFn = createServerFn({ method: 'POST' })
	.validator(leadCreateSchema)
	.handler(async ({ data }): Promise<Lead> => {
		await requireAdmin();
		const parsed = leadCreateSchema.parse(data);
		return runSafe(async () => {
			const created = await createLead(parsed);
			if (!created) throw new Error('Could not create lead');
			return created;
		});
	});

export const updateLeadFn = createServerFn({ method: 'POST' })
	.validator(leadUpdateSchema)
	.handler(async ({ data }): Promise<Lead> => {
		await requireAdmin();
		const { id, ...patch } = leadUpdateSchema.parse(data);
		return runSafe(async () => {
			const updated = await updateLead(clampId(id), patch);
			if (!updated) throw new Error('Lead not found');
			return updated;
		});
	});

export const deleteLeadFn = createServerFn({ method: 'POST' })
	.validator(z.object({ id: z.number().int().positive() }))
	.handler(async ({ data }): Promise<{ deleted: boolean }> => {
		await requireAdmin();
		return runSafe(async () => ({
			deleted: await deleteLead(clampId(data.id)),
		}));
	});
