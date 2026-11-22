import { render } from '@react-email/render';
import { Resend } from 'resend';
import { NewsletterActivation } from '@/emails/newsletter-activation';
import { NewsletterConfirmation } from '@/emails/newsletter-confirmation';
import { site } from '@/lib/site';

const DEFAULT_FROM = `${site.name} <noreply@zenoxcore.com>`;

/** CR/LF in a header value can inject additional mail headers. */
const safeHeaderValue = (value: string) => value.replace(/[\r\n]+/g, ' ');

type SendEmailOptions = {
	to: string;
	subject: string;
	template: React.ReactElement;
	replyTo?: string;
	headers?: Record<string, string>;
};

/** Render a React Email template and send it through Resend. */
export async function sendEmail({
	to,
	subject,
	template,
	replyTo,
	headers,
}: SendEmailOptions): Promise<{ ok: boolean; reason?: string }> {
	const apiKey = process.env.RESEND_API_KEY;
	if (!apiKey) return { ok: false, reason: 'RESEND_API_KEY is not set' };

	const [html, text] = await Promise.all([
		render(template),
		render(template, { plainText: true }),
	]);

	const resend = new Resend(apiKey);
	const { error } = await resend.emails.send({
		from: process.env.RESEND_FROM ?? DEFAULT_FROM,
		to,
		subject: safeHeaderValue(subject),
		html,
		text,
		...(replyTo ? { replyTo: safeHeaderValue(replyTo) } : {}),
		...(headers
			? {
					headers: Object.fromEntries(
						Object.entries(headers).map(([name, value]) => [
							name,
							safeHeaderValue(value),
						]),
					),
				}
			: {}),
	});

	if (error) return { ok: false, reason: error.message };
	return { ok: true };
}

/** Send the activation link that must be clicked before joining the list. */
export async function sendActivationEmail(
	to: string,
	verificationToken: string,
) {
	const confirmUrl = `${site.url}/confirm?token=${encodeURIComponent(verificationToken)}`;

	return sendEmail({
		to,
		subject: `Confirm your ${site.name} newsletter subscription`,
		template: <NewsletterActivation confirmUrl={confirmUrl} />,
	});
}

/** Send a confirmation email with a personal unsubscribe link. */
export async function sendSubscribeConfirmation(
	to: string,
	unsubscribeToken: string,
) {
	const unsubscribeUrl = `${site.url}/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

	return sendEmail({
		to,
		subject: `You're on the ${site.name} list`,
		template: <NewsletterConfirmation unsubscribeUrl={unsubscribeUrl} />,
		headers: {
			'List-Unsubscribe': `<${unsubscribeUrl}>`,
			'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
		},
	});
}
