import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { Project, ProjectExtra } from '@/components/pages/work/types';
import { db } from '@/server/db';
import {
	asMetrics,
	asTestimonial,
	asTimeline,
	type ProjectRow,
} from '@/server/project-mappers';

const STATUS = 'published' as const;

function toProject(row: ProjectRow): Project {
	return {
		id: row.id,
		slug: row.slug,
		client: row.client,
		title: row.title,
		category: row.category,
		year: row.year,
		summary: row.summary,
		result: row.result,
		liveUrl: row.liveUrl,
		image: row.image,
		imageAlt: row.imageAlt,
		gallery: row.gallery,
		services: row.services,
		challenge: row.challenge,
		approach: row.approach,
		outcome: row.outcome,
		metrics: asMetrics(row.metrics),
		testimonial: asTestimonial(row.testimonial),
		homeDescription: row.homeDescription,
		featured: row.featured,
		updatedAt: row.updatedAt.toISOString(),
	};
}

function toExtra(row: ProjectRow): ProjectExtra {
	return {
		gallery: row.gallery,
		deliverables: row.deliverables,
		technologies: row.technologies,
		timeline: asTimeline(row.timeline),
	};
}

/** All published case studies, in dashboard-defined order. */
export const getPublishedProjects = createServerFn({ method: 'GET' }).handler(
	async (): Promise<Project[]> => {
		const rows = await db.project.findMany({
			where: { status: STATUS },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
		});
		return rows.map((row) => toProject(row as ProjectRow));
	},
);

/** Projects selected for the homepage carousel. */
export const getFeaturedProjects = createServerFn({ method: 'GET' }).handler(
	async (): Promise<Project[]> => {
		const rows = await db.project.findMany({
			where: { status: STATUS, featured: true },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
		});
		return rows.map((row) => toProject(row as ProjectRow));
	},
);

const slugSchema = z.object({ slug: z.string().trim().min(1) });

export const getPublishedProjectBySlug = createServerFn({ method: 'GET' })
	.validator((input: unknown) => slugSchema.parse(input))
	.handler(
		async ({
			data,
		}): Promise<{
			project: Project;
			extra: ProjectExtra;
			next: Project | null;
		} | null> => {
			const all = await db.project.findMany({
				where: { status: STATUS },
				orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
			});
			const index = all.findIndex((row) => row.slug === data.slug);
			if (index < 0) return null;
			const row = all[index];
			return {
				project: toProject(row as ProjectRow),
				extra: toExtra(row as ProjectRow),
				next: all[index + 1] ? toProject(all[index + 1] as ProjectRow) : null,
			};
		},
	);
