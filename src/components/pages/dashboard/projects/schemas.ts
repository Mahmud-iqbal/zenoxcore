import { z } from 'zod';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const optionalUrl = z
	.string()
	.trim()
	.refine((value) => value === '' || /^https?:\/\//i.test(value), {
		message: 'Enter a valid URL starting with http:// or https://.',
	});

const lines = z
	.array(z.string())
	.transform((items) => items.map((item) => item.trim()).filter(Boolean));

const imageUrls = z
	.array(optionalUrl)
	.transform((items) => items.filter(Boolean));

const absoluteUrl = z
	.string()
	.trim()
	.refine((value) => /^https?:\/\//i.test(value), {
		message: 'Enter a valid URL starting with http:// or https://.',
	});

export const projectSchema = z.object({
	client: z.string().trim().min(2, 'Please enter a client name.').max(120),
	title: z.string().trim().min(2, 'Please enter a headline.').max(160),
	slug: z
		.string()
		.trim()
		.min(2, 'Please enter a URL slug.')
		.max(160)
		.regex(SLUG_PATTERN, 'Use lowercase letters, numbers and single hyphens.'),
	category: z.string().trim().min(2, 'Please enter a category.').max(60),
	year: z.string().trim().max(10),
	summary: z.string().trim().min(10, 'Write a short summary.').max(400),
	result: z.string().trim().min(2, 'Enter the headline result.').max(60),
	liveUrl: optionalUrl,

	image: absoluteUrl.refine((value) => value.length > 0, 'Add a cover image.'),
	imageAlt: z.string().trim().max(160),
	gallery: imageUrls.pipe(z.array(z.string()).max(8)),

	services: lines.pipe(z.array(z.string().max(60)).max(20)),
	challenge: z
		.string()
		.trim()
		.min(20, 'Describe the challenge.')
		.max(5000, 'Challenge is too long.'),
	approach: z
		.string()
		.trim()
		.min(20, 'Describe your approach.')
		.max(5000, 'Approach is too long.'),
	outcome: z
		.string()
		.trim()
		.min(20, 'Describe the outcome.')
		.max(5000, 'Outcome is too long.'),

	deliverables: lines.pipe(z.array(z.string().max(160)).max(20)),
	technologies: lines.pipe(z.array(z.string().max(60)).max(20)),
	timeline: z
		.array(
			z.object({
				phase: z.string().trim().min(1).max(60),
				duration: z.string().trim().max(40),
				detail: z.string().trim().max(240),
			}),
		)
		.max(8),

	metrics: z
		.array(
			z.object({
				value: z.string().trim().min(1).max(20),
				label: z.string().trim().min(1).max(60),
			}),
		)
		.max(6),
	testimonial: z.object({
		quote: z.string().trim().max(600),
		name: z.string().trim().max(80),
		role: z.string().trim().max(120),
	}),

	homeDescription: z.string().trim().max(200),
	status: z.enum(['draft', 'published']),
	featured: z.boolean(),
	sortOrder: z.number().int().min(0).max(10000),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

export const emptyProjectValues: ProjectFormValues = {
	client: '',
	title: '',
	slug: '',
	category: 'Web development',
	year: String(new Date().getFullYear()),
	summary: '',
	result: '',
	liveUrl: '',
	image: '',
	imageAlt: '',
	gallery: [],
	services: [],
	challenge: '',
	approach: '',
	outcome: '',
	deliverables: [],
	technologies: [],
	timeline: [],
	metrics: [],
	testimonial: { quote: '', name: '', role: '' },
	homeDescription: '',
	status: 'draft',
	featured: false,
	sortOrder: 0,
};
