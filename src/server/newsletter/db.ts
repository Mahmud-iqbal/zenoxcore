import type { NewsletterSubscription } from '@/lib/newsletter';
import { q } from '@/server/db';

export type NewsletterSubscriber = {
	id: number;
	email: string;
	status: 'active' | 'unsubscribed';
	consentAt: string;
	createdAt: string;
	updatedAt: string;
};

type NewsletterSubscriberRow = {
	id: number;
	email: string;
	status: 'active' | 'unsubscribed';
	consent_at: Date | string;
	created_at: Date | string;
	updated_at: Date | string;
};

function asIso(value: Date | string): string {
	return value instanceof Date
		? value.toISOString()
		: new Date(value).toISOString();
}

function rowToSubscriber(row: NewsletterSubscriberRow): NewsletterSubscriber {
	return {
		id: row.id,
		email: row.email,
		status: row.status,
		consentAt: asIso(row.consent_at),
		createdAt: asIso(row.created_at),
		updatedAt: asIso(row.updated_at),
	};
}

const SUBSCRIBER_COLUMNS =
	'id, email, status, consent_at, created_at, updated_at';

export async function subscribeToNewsletter(
	input: NewsletterSubscription,
): Promise<void> {
	await q(
		`INSERT INTO newsletter_subscriber (email)
		 VALUES ($1)
		 ON CONFLICT (email) DO UPDATE SET
			status = 'active',
			consent_at = now(),
			updated_at = now()`,
		[input.email],
	);
}

export async function listNewsletterSubscribers(options: {
	page: number;
	perPage?: number;
}): Promise<{
	items: NewsletterSubscriber[];
	total: number;
	page: number;
	perPage: number;
	totalPages: number;
}> {
	const perPage = Math.min(50, Math.max(1, options.perPage ?? 25));
	const totalResult = await q<{ count: string }>(
		'SELECT count(*)::text AS count FROM newsletter_subscriber',
	);
	const total = Number.parseInt(totalResult.rows[0]?.count ?? '0', 10);
	const totalPages = Math.max(1, Math.ceil(total / perPage));
	const page = Math.min(Math.max(1, options.page), totalPages);
	const result = await q<NewsletterSubscriberRow>(
		`SELECT ${SUBSCRIBER_COLUMNS} FROM newsletter_subscriber
		 ORDER BY created_at DESC, id DESC
		 LIMIT $1 OFFSET $2`,
		[perPage, (page - 1) * perPage],
	);

	return {
		items: result.rows.map(rowToSubscriber),
		total,
		page,
		perPage,
		totalPages,
	};
}

export async function setNewsletterSubscriberStatus(
	id: number,
	status: 'unsubscribed',
): Promise<boolean> {
	const result = await q(
		`UPDATE newsletter_subscriber
		 SET status = $2, updated_at = now()
		 WHERE id = $1`,
		[id, status],
	);
	return (result.rowCount ?? 0) > 0;
}

export async function deleteNewsletterSubscriber(id: number): Promise<boolean> {
	const result = await q('DELETE FROM newsletter_subscriber WHERE id = $1', [
		id,
	]);
	return (result.rowCount ?? 0) > 0;
}
