// src/lib/work.ts
// Client-safe portfolio domain types and validation. Server modules map the
// snake_case `work_project` columns onto these types so SQL never leaks out.
import { z } from 'zod';

export const WORK_KINDS = ['site', 'dashboard', 'chat'] as const;
export type WorkKind = (typeof WORK_KINDS)[number];

export const WORK_KIND_LABELS: Record<WorkKind, string> = {
	site: 'Website',
	dashboard: 'Dashboard',
	chat: 'Chat / AI',
};

export function parseWorkKind(value: unknown): WorkKind | undefined {
	return typeof value === 'string' &&
		(WORK_KINDS as readonly string[]).includes(value)
		? (value as WorkKind)
		: undefined;
}

export const WORK_RATIOS = ['wide', 'tall', 'square'] as const;
export type WorkRatio = (typeof WORK_RATIOS)[number];

export const WORK_RATIO_LABELS: Record<WorkRatio, string> = {
	wide: 'Wide (16:10)',
	tall: 'Tall (4:5)',
	square: 'Square',
};

export function parseWorkRatio(value: unknown): WorkRatio | undefined {
	return typeof value === 'string' &&
		(WORK_RATIOS as readonly string[]).includes(value)
		? (value as WorkRatio)
		: undefined;
}

/** Display fields shared by database rows and the static example projects. */
export type WorkProjectContent = {
	title: string;
	category: string;
	serviceSlug: string;
	summary: string;
	challenge: string;
	solution: string;
	result: string;
	tags: string[];
	featured?: boolean;
	image?: string | null;
	hue?: number;
	kind?: WorkKind;
	ratio?: WorkRatio;
};

export type WorkProject = WorkProjectContent & {
	id: number;
	featured: boolean;
	image: string | null;
	createdAt: string;
	updatedAt: string;
};

/** Result of uploading a work project image to Cloudinary. */
export type UploadedWorkImage = {
	url: string;
	publicId: string;
	width: number | null;
	height: number | null;
};

/* ----------------------------- validation ------------------------------ */

const optionalHttpUrl = z.preprocess(
	(value) => {
		if (typeof value !== 'string') return value;
		const trimmed = value.trim();
		return trimmed === '' ? null : trimmed;
	},
	z
		.string()
		.max(2048)
		.refine(
			(value) => /^https?:\/\/\S+$/i.test(value),
			'Image must be a valid http(s) URL',
		)
		.nullish(),
);

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const text = (max: number) => z.string().trim().min(1).max(max);

export const workProjectInputSchema = z.object({
	title: text(200),
	category: text(120),
	serviceSlug: text(120).regex(
		slugPattern,
		'Service slug must be lowercase words separated by hyphens',
	),
	summary: text(400),
	challenge: text(5_000),
	solution: text(5_000),
	result: text(5_000),
	tags: z.array(text(40)).max(20),
	featured: z.boolean().default(false),
	image: optionalHttpUrl,
});

export type WorkProjectInput = z.infer<typeof workProjectInputSchema>;

export const workProjectUpdateSchema = workProjectInputSchema.extend({
	id: z.number().int().positive(),
});
