import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type {
	Project,
	ProjectExtra,
	ProjectMetric,
	ProjectTestimonial,
	ProjectTimelineStep,
} from '@/components/pages/work/types';
import { db } from '@/server/db';

const STATUS = 'published' as const;

function asMetrics(value: unknown): ProjectMetric[] {
	if (!Array.isArray(value)) return [];
	return value.filter(
		(item): item is ProjectMetric =>
			typeof item === 'object' &&
			item !== null &&
			typeof (item as ProjectMetric).value === 'string' &&
			typeof (item as ProjectMetric).label === 'string',
	);
}

function asTestimonial(value: unknown): ProjectTestimonial | null {
	if (typeof value !== 'object' || value === null) return null;
	const item = value as Record<string, unknown>;
	if (
		typeof item.quote !== 'string' ||
		typeof item.name !== 'string' ||
		typeof item.role !== 'string'
	) {
		return null;
	}
	return { quote: item.quote, name: item.name, role: item.role };
}

function asTimeline(value: unknown): ProjectTimelineStep[] {
	if (!Array.isArray(value)) return [];
	return value.filter(
		(item): item is ProjectTimelineStep =>
			typeof item === 'object' &&
			item !== null &&
			typeof (item as ProjectTimelineStep).phase === 'string' &&
			typeof (item as ProjectTimelineStep).duration === 'string' &&
			typeof (item as ProjectTimelineStep).detail === 'string',
	);
}

type Row = {
	id: string;
	slug: string;
	client: string;
	title: string;
	category: string;
	year: string;
	summary: string;
	result: string;
	liveUrl: string | null;
	image: string;
	imageAlt: string | null;
	gallery: string[];
	services: string[];
	challenge: string;
	approach: string;
	outcome: string;
	metrics: unknown;
	testimonial: unknown;
	deliverables: string[];
	technologies: string[];
	timeline: unknown;
	homeDescription: string | null;
	featured: boolean;
	updatedAt: Date;
};

function toProject(row: Row): Project {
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

function toExtra(row: Row): ProjectExtra {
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
		return rows.map((row) => toProject(row as Row));
	},
);

/** Projects selected for the homepage carousel. */
export const getFeaturedProjects = createServerFn({ method: 'GET' }).handler(
	async (): Promise<Project[]> => {
		const rows = await db.project.findMany({
			where: { status: STATUS, featured: true },
			orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
		});
		return rows.map((row) => toProject(row as Row));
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
				project: toProject(row as Row),
				extra: toExtra(row as Row),
				next: all[index + 1] ? toProject(all[index + 1] as Row) : null,
			};
		},
	);

/** Plain DB query for the non-route SEO/text generators. */
export async function getSeoProjects() {
	const rows = await db.project.findMany({
		where: { status: STATUS },
		orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
		select: {
			slug: true,
			client: true,
			title: true,
			year: true,
			services: true,
			summary: true,
			result: true,
			image: true,
			challenge: true,
			approach: true,
			outcome: true,
			updatedAt: true,
			metrics: true,
			testimonial: true,
		},
	});
	return rows.map((row) => ({
		slug: row.slug,
		client: row.client,
		title: row.title,
		year: row.year,
		services: row.services,
		summary: row.summary,
		result: row.result,
		image: row.image,
		challenge: row.challenge,
		approach: row.approach,
		outcome: row.outcome,
		updatedAt: row.updatedAt.toISOString(),
		metrics: asMetrics(row.metrics),
		testimonial: asTestimonial(row.testimonial),
	}));
}
