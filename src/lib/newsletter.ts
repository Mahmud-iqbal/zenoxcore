import { z } from 'zod';

export const newsletterSchema = z.object({
	email: z
		.string()
		.trim()
		.toLowerCase()
		.min(1, 'Please enter your email address.')
		.pipe(z.email('Please enter a valid email address.')),
	consent: z
		.boolean()
		.refine((value) => value, 'Please agree to receive email updates.'),
});

export type NewsletterSubscription = z.infer<typeof newsletterSchema>;
