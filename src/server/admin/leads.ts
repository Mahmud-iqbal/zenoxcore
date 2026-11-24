import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
	type FollowUpFormValues,
	followUpSchema,
	LEAD_STATUS_LABELS,
	type LeadFormValues,
	leadSchema,
} from '@/components/pages/dashboard/leads/schemas';
import { db } from '@/server/db';
import { requireSession } from '@/server/session';

function optional(value: string | undefined): string | null {
	const trimmed = value?.trim();
	return trimmed ? trimmed : null;
}

function toDate(value: string | undefined): Date | null {
	if (!value?.trim()) return null;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
}

function toData(values: LeadFormValues) {
	return {
		name: optional(values.name),
		company: optional(values.company),
		email: optional(values.email)?.toLowerCase() ?? null,
		phone: optional(values.phone),
		whatsapp: optional(values.whatsapp),
		website: optional(values.website),
		linkedin: optional(values.linkedin),
		facebook: optional(values.facebook),
		instagram: optional(values.instagram),
		x: optional(values.x),
		source: values.source,
		sourceDetail: optional(values.sourceDetail),
		service: optional(values.service),
		budget: optional(values.budget),
		status: values.status,
		estimatedValue: optional(values.estimatedValue),
		nextFollowUpAt: toDate(values.nextFollowUpAt),
		lastContactedAt: toDate(values.lastContactedAt),
		notes: optional(values.notes),
		tags: values.tags,
	};
}

const listSchema = z.object({
	page: z.number().int().min(1).max(1000).optional(),
	q: z.string().trim().max(100).optional(),
	status: z
		.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'])
		.optional(),
	source: z
		.enum([
			'referral',
			'linkedin',
			'facebook',
			'instagram',
			'google',
			'event',
			'cold_outreach',
			'website',
			'other',
		])
		.optional(),
	due: z.enum(['overdue', 'upcoming']).optional(),
});

const PAGE_SIZE = 15;

export const getAdminLeadsPage = createServerFn({ method: 'GET' })
	.validator((input: unknown) => listSchema.parse(input ?? {}))
	.handler(async ({ data }) => {
		await requireSession();
		const page = data.page ?? 1;
		const term = data.q?.trim();
		const now = new Date();
		const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

		const where = {
			...(term
				? {
						OR: [
							{ name: { contains: term, mode: 'insensitive' as const } },
							{ company: { contains: term, mode: 'insensitive' as const } },
							{ email: { contains: term, mode: 'insensitive' as const } },
							{ phone: { contains: term, mode: 'insensitive' as const } },
						],
					}
				: {}),
			...(data.status ? { status: data.status } : {}),
			...(data.source ? { source: data.source } : {}),
			...(data.due === 'overdue'
				? { nextFollowUpAt: { lt: now } }
				: data.due === 'upcoming'
					? { nextFollowUpAt: { gte: now, lte: inSevenDays } }
					: {}),
		};

		const [total, rows] = await Promise.all([
			db.lead.count({ where }),
			db.lead.findMany({
				where,
				orderBy: [{ nextFollowUpAt: 'asc' }, { createdAt: 'desc' }],
				skip: (page - 1) * PAGE_SIZE,
				take: PAGE_SIZE,
				select: {
					id: true,
					name: true,
					company: true,
					email: true,
					phone: true,
					whatsapp: true,
					status: true,
					source: true,
					nextFollowUpAt: true,
					tags: true,
					createdAt: true,
					updatedAt: true,
				},
			}),
		]);

		const [newCount, pipelineCount, overdueCount] = await Promise.all([
			db.lead.count({ where: { status: 'new' } }),
			db.lead.count({
				where: { status: { in: ['contacted', 'qualified', 'proposal'] } },
			}),
			db.lead.count({ where: { nextFollowUpAt: { lt: now } } }),
		]);

		return {
			items: rows.map((row) => ({
				...row,
				nextFollowUpAt: row.nextFollowUpAt?.toISOString() ?? null,
				createdAt: row.createdAt.toISOString(),
				updatedAt: row.updatedAt.toISOString(),
			})),
			total,
			page,
			perPage: PAGE_SIZE,
			totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
			stats: {
				total: await db.lead.count(),
				new: newCount,
				inPipeline: pipelineCount,
				overdue: overdueCount,
			},
		};
	});

const idSchema = z.object({ id: z.string().uuid() });

export const getAdminLead = createServerFn({ method: 'GET' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const lead = await db.lead.findUnique({
			where: { id: data.id },
			include: {
				followUps: { orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }] },
			},
		});
		if (!lead) return null;
		return {
			lead: {
				...lead,
				nextFollowUpAt: lead.nextFollowUpAt?.toISOString() ?? '',
				lastContactedAt: lead.lastContactedAt?.toISOString() ?? '',
				createdAt: lead.createdAt.toISOString(),
				updatedAt: lead.updatedAt.toISOString(),
			},
			followUps: lead.followUps.map((item) => ({
				...item,
				occurredAt: item.occurredAt.toISOString(),
				nextFollowUpAt: item.nextFollowUpAt?.toISOString() ?? '',
				createdAt: item.createdAt.toISOString(),
			})),
		};
	});

export const createLead = createServerFn({ method: 'POST' })
	.validator((input: unknown) => leadSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const lead = await db.lead.create({ data: toData(data) });
		return { ok: true, id: lead.id };
	});

const updateSchema = leadSchema.extend({ id: z.string().uuid() });

export const updateLead = createServerFn({ method: 'POST' })
	.validator((input: unknown) => updateSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const { id, ...values } = data;
		await db.lead.update({ where: { id }, data: toData(values) });
		return { ok: true };
	});

const statusSchema = idSchema.extend({
	status: z.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'lost']),
});

/** Status changes are logged so the follow-up timeline has no gaps. */
export const setLeadStatus = createServerFn({ method: 'POST' })
	.validator((input: unknown) => statusSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.$transaction([
			db.lead.update({ where: { id: data.id }, data: { status: data.status } }),
			db.leadFollowUp.create({
				data: {
					leadId: data.id,
					kind: 'status_change',
					note: `Status changed to ${LEAD_STATUS_LABELS[data.status]}`,
				},
			}),
		]);
		return { ok: true };
	});

const addFollowUpSchema = idSchema.extend({ followUp: followUpSchema });

export const addLeadFollowUp = createServerFn({ method: 'POST' })
	.validator((input: unknown) => addFollowUpSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const values: FollowUpFormValues = data.followUp;
		const occurredAt = toDate(values.occurredAt) ?? new Date();
		const nextFollowUpAt = toDate(values.nextFollowUpAt);

		await db.$transaction([
			db.leadFollowUp.create({
				data: {
					leadId: data.id,
					kind: values.kind,
					note: optional(values.note),
					occurredAt,
					nextFollowUpAt,
				},
			}),
			db.lead.update({
				where: { id: data.id },
				data: {
					lastContactedAt:
						values.kind === 'status_change' ? undefined : occurredAt,
					...(nextFollowUpAt ? { nextFollowUpAt } : {}),
				},
			}),
		]);
		return { ok: true };
	});

const deleteFollowUpSchema = idSchema.extend({ followUpId: z.string().uuid() });

export const deleteLeadFollowUp = createServerFn({ method: 'POST' })
	.validator((input: unknown) => deleteFollowUpSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.leadFollowUp.delete({ where: { id: data.followUpId } });
		const latest = await db.leadFollowUp.findFirst({
			where: { leadId: data.id, nextFollowUpAt: { not: null } },
			orderBy: { nextFollowUpAt: 'desc' },
			select: { nextFollowUpAt: true },
		});
		await db.lead.update({
			where: { id: data.id },
			data: { nextFollowUpAt: latest?.nextFollowUpAt ?? null },
		});
		return { ok: true };
	});

export const deleteLead = createServerFn({ method: 'POST' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.lead.delete({ where: { id: data.id } });
		return { ok: true };
	});
