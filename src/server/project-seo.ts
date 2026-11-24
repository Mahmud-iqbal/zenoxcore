import type { SeoProject } from '@/components/pages/work/types';
import { db } from '@/server/db';
import { asMetrics, asTestimonial } from '@/server/project-mappers';

/**
 * Server-only project query for sitemap.xml, llms*.txt and the AI chat
 * reference. Kept out of `projects.ts` so client routes can import the public
 * server functions there without pulling Prisma into the browser bundle.
 */
export async function getSeoProjects(): Promise<SeoProject[]> {
	const rows = await db.project.findMany({
		where: { status: 'published' },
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
