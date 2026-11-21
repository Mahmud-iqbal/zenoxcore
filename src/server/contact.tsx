import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { budgetOptions, serviceOptions } from '@/data/contact';
import { ContactConfirmation } from '@/emails/contact-confirmation';
import { ContactNotification } from '@/emails/contact-notification';
import { site } from '@/lib/site';
import { db } from '@/server/db';
import { sendEmail } from '@/server/email';
import { originAllowed, rateLimited, requestIp } from '@/server/rate-limit';
import { requireSession } from '@/server/session';

const enquirySchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Enter your name')
		.refine((value) => !/[\r\n]/.test(value), 'Enter a valid name'),
	email: z.email('Enter a valid email address'),
	phone: z.string().trim().optional(),
	service: z.string().optional(),
	budget: z.string().optional(),
	message: z.string().trim().min(10, 'Tell us a little more'),
});

const statusSchema = z.object({
	id: z.string().uuid(),
	status: z.enum(['new', 'contacted', 'qualified', 'won', 'lost']),
});

const labelFor = (
	options: { value: string; label: string }[],
	value?: string | null,
) => options.find((option) => option.value === value)?.label ?? value ?? null;

/** Save a contact enquiry and notify both the team and the visitor. */
export const submitEnquiry = createServerFn({ method: 'POST' })
	.validator((input: unknown) => enquirySchema.parse(input))
	.handler(async ({ data }) => {
		if (!originAllowed()) throw new Error('Forbidden');
		if (rateLimited(`enquiry:${requestIp()}`, 3)) {
			throw new Error('Too many enquiries. Please try again later.');
		}
		const email = data.email.toLowerCase().trim();
		const enquiry = await db.enquiry.create({
			data: {
				name: data.name,
				email,
				phone: data.phone || null,
				service: data.service || null,
				budget: data.budget || null,
				message: data.message,
			},
		});

		const submittedAt = new Intl.DateTimeFormat('en-GB', {
			dateStyle: 'medium',
			timeStyle: 'short',
		}).format(new Date(enquiry.createdAt));

		const notification = await sendEmail({
			to: process.env.ADMIN_EMAIL ?? site.email,
			subject: `New enquiry from ${data.name}`,
			template: (
				<ContactNotification
					name={data.name}
					email={email}
					phone={data.phone}
					service={labelFor(serviceOptions, data.service)}
					budget={labelFor(budgetOptions, data.budget)}
					message={data.message}
					submittedAt={submittedAt}
				/>
			),
			replyTo: email,
		});
		if (!notification.ok) {
			console.warn(
				`[contact] team notification failed: ${notification.reason}`,
			);
		}

		const confirmation = await sendEmail({
			to: email,
			subject: `Thanks for contacting ${site.name}`,
			template: (
				<ContactConfirmation
					name={data.name}
					service={labelFor(serviceOptions, data.service)}
				/>
			),
		});
		if (!confirmation.ok) {
			console.warn(
				`[contact] visitor confirmation failed: ${confirmation.reason}`,
			);
		}

		return { ok: true };
	});

/** All enquiries, newest first. Dashboard use only. */
export const getEnquiries = createServerFn({ method: 'GET' }).handler(
	async () => {
		await requireSession();
		return db.enquiry.findMany({ orderBy: { createdAt: 'desc' } });
	},
);

/** Update an enquiry's pipeline status. Dashboard use only. */
export const setEnquiryStatus = createServerFn({ method: 'POST' })
	.validator((input: unknown) => statusSchema.parse(input))
	.handler(async ({ data }) => {
		await requireSession();
		await db.enquiry.update({
			where: { id: data.id },
			data: { status: data.status },
		});
		return { ok: true };
	});
