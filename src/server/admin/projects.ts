import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import {
	type ProjectFormValues,
	projectSchema,
} from '@/components/pages/dashboard/projects/schemas';
import type { ProjectTimelineStep } from '@/components/pages/work/types';
import { invalidateChatIndex } from '@/server/chat-index';
import { db } from '@/server/db';
import { requireSession } from '@/server/session';

function toData(values: ProjectFormValues) {
	return {
		client: values.client,
		title: values.title,
		slug: values.slug,
		category: values.category,
		year: values.year,
		summary: values.summary,
		result: values.result,
		liveUrl: values.liveUrl || null,
		image: values.image,
		imageAlt: values.imageAlt || null,
		gallery: values.gallery,
		services: values.services,
		challenge: values.challenge,
		approach: values.approach,
		outcome: values.outcome,
		metrics: values.metrics,
		testimonial: values.testimonial.quote ? values.testimonial : {},
		deliverables: values.deliverables,
		technologies: values.technologies,
		timeline: values.timeline,
		homeDescription: values.homeDescription || null,
		status: values.status,
		featured: values.featured,
		sortOrder: values.sortOrder,
	};
}

const adminListSchema = z.object({
	page: z.number().int().min(1).max(1000).optional(),
	q: z.string().trim().max(100).optional(),
	status: z.enum(['draft', 'published']).optional(),
});

const PAGE_SIZE = 10;

export const getAdminProjectsPage = createServerFn({ method: 'GET' })
	.validator((input: unknown) => adminListSchema.parse(input ?? {}))
	.handler(async ({ data }) => {
		await requireSession();
		const page = data.page ?? 1;
		const term = data.q?.trim();
		const where = {
			...(term
				? {
						OR: [
							{ client: { contains: term, mode: 'insensitive' as const } },
							{ title: { contains: term, mode: 'insensitive' as const } },
							{ slug: { contains: term, mode: 'insensitive' as const } },
						],
					}
				: {}),
			...(data.status ? { status: data.status } : {}),
		};

		const [total, rows] = await Promise.all([
			db.project.count({ where }),
			db.project.findMany({
				where,
				orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
				skip: (page - 1) * PAGE_SIZE,
				take: PAGE_SIZE,
				select: {
					id: true,
					client: true,
					title: true,
					slug: true,
					category: true,
					status: true,
					featured: true,
					sortOrder: true,
					image: true,
					updatedAt: true,
				},
			}),
		]);

		return {
			items: rows.map((row) => ({
				...row,
				updatedAt: row.updatedAt.toISOString(),
			})),
			total,
			page,
			perPage: PAGE_SIZE,
			totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
		};
	});

const idSchema = z.object({ id: z.string().uuid() });

export const getAdminProject = createServerFn({ method: 'GET' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const row = await db.project.findUnique({ where: { id: data.id } });
		if (!row) return null;

		const timeline = Array.isArray(row.timeline)
			? (row.timeline as ProjectTimelineStep[])
			: [];
		const testimonial =
			typeof row.testimonial === 'object' && row.testimonial !== null
				? (row.testimonial as { quote: string; name: string; role: string })
				: { quote: '', name: '', role: '' };
		const metrics = Array.isArray(row.metrics)
			? (row.metrics as { value: string; label: string }[])
			: [];

		return {
			...row,
			updatedAt: row.updatedAt.toISOString(),
			createdAt: row.createdAt.toISOString(),
			timeline,
			testimonial,
			metrics,
		};
	});

const createSchema = projectSchema;
const updateSchema = projectSchema.extend({ id: z.string().uuid() });

async function slugIsTaken(slug: string, exceptId?: string): Promise<boolean> {
	const row = await db.project.findFirst({
		where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) },
		select: { id: true },
	});
	return Boolean(row);
}

export const createProject = createServerFn({ method: 'POST' })
	.validator((input: unknown) => createSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		if (await slugIsTaken(data.slug)) {
			throw new Error(
				`The slug "${data.slug}" is already in use. Choose another.`,
			);
		}
		await db.project.create({ data: toData(data) });
		invalidateChatIndex();
		return { ok: true };
	});

export const updateProject = createServerFn({ method: 'POST' })
	.validator((input: unknown) => updateSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		const { id, ...values } = data;
		const existing = await db.project.findUnique({
			where: { id },
			select: { slug: true },
		});
		if (!existing) throw new Error('Project not found');
		if (values.slug !== existing.slug && (await slugIsTaken(values.slug, id))) {
			throw new Error(
				`The slug "${values.slug}" is already in use. Choose another.`,
			);
		}
		await db.project.update({ where: { id }, data: toData(values) });
		invalidateChatIndex();
		return { ok: true };
	});

const statusSchema = z.object({
	id: z.string().uuid(),
	status: z.enum(['draft', 'published']),
});

export const setProjectStatus = createServerFn({ method: 'POST' })
	.validator((input: unknown) => statusSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.project.update({
			where: { id: data.id },
			data: { status: data.status },
		});
		invalidateChatIndex();
		return { ok: true };
	});

const featuredSchema = z.object({
	id: z.string().uuid(),
	featured: z.boolean(),
});

export const setProjectFeatured = createServerFn({ method: 'POST' })
	.validator((input: unknown) => featuredSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.project.update({
			where: { id: data.id },
			data: { featured: data.featured },
		});
		invalidateChatIndex();
		return { ok: true };
	});

export const deleteProject = createServerFn({ method: 'POST' })
	.validator((input: unknown) => idSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.project.delete({ where: { id: data.id } });
		invalidateChatIndex();
		return { ok: true };
	});
