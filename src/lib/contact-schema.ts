import { z } from 'zod';
import { budgetOptions, serviceOptions } from '@/data/contact';

const serviceValues = serviceOptions.map((option) => option.value) as [
	string,
	...string[],
];
const budgetValues = budgetOptions.map((option) => option.value) as [
	string,
	...string[],
];

/**
 * Shared by the contact form and the server function so client validation and
 * server validation cannot drift. Bounds also stop a single anonymous request
 * from persisting and emailing unbounded content.
 */
export const enquirySchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Enter your name')
		.max(120, 'Name is too long')
		.refine((value) => !/[\r\n]/.test(value), 'Enter a valid name'),
	email: z.email('Enter a valid email address'),
	phone: z.string().trim().max(40, 'Phone number is too long').optional(),
	service: z.enum(serviceValues).optional(),
	budget: z.enum(budgetValues).optional(),
	message: z
		.string()
		.trim()
		.min(10, 'Tell us a little more')
		.max(5000, 'Message is too long'),
});

export type EnquiryValues = z.infer<typeof enquirySchema>;
