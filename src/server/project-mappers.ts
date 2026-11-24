import type {
	ProjectMetric,
	ProjectTestimonial,
	ProjectTimelineStep,
} from '@/components/pages/work/types';

/** Shared shape for the Prisma rows used by the public project queries. */
export type ProjectRow = {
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

export function asMetrics(value: unknown): ProjectMetric[] {
	if (!Array.isArray(value)) return [];
	return value.filter(
		(item): item is ProjectMetric =>
			typeof item === 'object' &&
			item !== null &&
			typeof (item as ProjectMetric).value === 'string' &&
			typeof (item as ProjectMetric).label === 'string',
	);
}

export function asTestimonial(value: unknown): ProjectTestimonial | null {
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

export function asTimeline(value: unknown): ProjectTimelineStep[] {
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
