import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

export const PROJECT_TYPES = [
	'Web development',
	'Custom software',
	'AI and automation',
	'SEO and growth',
	'Support and maintenance',
	'Something else',
] as const;

export const BUDGETS = [
	'Under $5,000',
	'$5,000 - $15,000',
	'$15,000 - $50,000',
	'$50,000+',
	'Not sure yet',
] as const;

export const contactSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Please enter your name.')
		.max(100, 'Please keep your name under 100 characters.'),
	email: z
		.string()
		.trim()
		.toLowerCase()
		.min(1, 'Please enter your email address.')
		.pipe(z.email('Please enter a valid email address.')),
	company: z
		.string()
		.trim()
		.max(120, 'Please keep your company name under 120 characters.')
		.optional(),
	projectType: z
		.enum(PROJECT_TYPES, 'Please choose a project type.')
		.optional(),
	budget: z.enum(BUDGETS, 'Please choose a budget range.').optional(),
	serviceSlug: z
		.string()
		.max(120)
		.refine(
			(value) => value === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
		),
	message: z
		.string()
		.trim()
		.min(20, 'Please tell us a little more about the project.')
		.max(5000, 'Please keep your message under 5,000 characters.'),
	consent: z
		.boolean()
		.refine((value) => value, 'Please accept the privacy policy.'),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const submitContact = createServerFn({ method: 'POST' })
	.validator(contactSchema)
	.handler(async ({ data }) => {
		const parsed = contactSchema.parse(data);
		const { createContactEnquiry } = await import('@/server/enquiries/db');
		const { runSafe } = await import('@/server/fn-utils');
		return runSafe(async () => {
			const enquiry = await createContactEnquiry(parsed);
			if (!enquiry) throw new Error('Could not save contact enquiry.');
			return { ok: true as const };
		});
	});
