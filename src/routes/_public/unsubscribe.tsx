import { IconCheck, IconMailOff } from '@tabler/icons-react';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { pageSeo } from '@/lib/seo';
import { getSubscriberByToken, unsubscribe } from '@/server/newsletter';

export const Route = createFileRoute('/_public/unsubscribe')({
	head: () =>
		pageSeo({
			title: 'Unsubscribe — ZenoxCore',
			description: 'Manage your ZenoxCore newsletter subscription.',
			path: '/unsubscribe',
			noindex: true,
		}),
	validateSearch: (search: Record<string, unknown>) => {
		const token = typeof search.token === 'string' ? search.token : '';
		const isUuid =
			/^[\da-f]{8}-[\da-f]{4}-[1-5][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
				token,
			);
		return { token: isUuid ? token : '' };
	},
	// Use the validated search value — reading location.search directly let a
	// malformed token throw a Zod error instead of showing the friendly card.
	loaderDeps: ({ search }) => ({ token: search.token }),
	loader: ({ deps }) =>
		deps.token ? getSubscriberByToken({ data: { token: deps.token } }) : null,
	component: UnsubscribePage,
});

function MessageCard({
	title,
	description,
	icon,
}: {
	title: string;
	description: string;
	icon?: React.ReactNode;
}) {
	return (
		<Card className='border border-border bg-card shadow-sm'>
			<CardHeader className='items-center text-center'>
				{icon}
				<CardTitle className='font-heading text-xl'>{title}</CardTitle>
				<CardDescription className='text-center'>{description}</CardDescription>
			</CardHeader>
		</Card>
	);
}

function UnsubscribePage() {
	const subscriber = Route.useLoaderData();
	const { token } = Route.useSearch();
	const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>(
		'idle',
	);
	const [email, setEmail] = useState<string | null>(null);

	const onConfirm = async () => {
		setStatus('busy');
		try {
			const result = await unsubscribe({ data: { token } });
			if (result.ok) {
				setEmail(result.email);
				setStatus('done');
			} else {
				setStatus('error');
			}
		} catch {
			setStatus('error');
		}
	};

	let content: React.ReactNode;

	if (status === 'done') {
		content = (
			<MessageCard
				icon={
					<span className='flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
						<IconCheck className='size-6' aria-hidden />
					</span>
				}
				title="You're unsubscribed."
				description={`${email ?? 'Your email'} will no longer receive ZenoxCore newsletter emails. You can always subscribe again from the homepage.`}
			/>
		);
	} else if (!subscriber) {
		content = (
			<MessageCard
				title='Invalid or expired link'
				description="We couldn't find a subscription for this link. If you still want to unsubscribe, reply to any newsletter email and we'll take care of it."
			/>
		);
	} else if (subscriber.unsubscribedAt) {
		content = (
			<MessageCard
				icon={
					<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
						<IconCheck className='size-6' aria-hidden />
					</span>
				}
				title='Already unsubscribed'
				description={`${subscriber.email} was already removed from the newsletter list. Nothing else to do.`}
			/>
		);
	} else {
		content = (
			<Card className='border border-border bg-card shadow-sm'>
				<CardHeader className='items-center text-center'>
					<span className='flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
						<IconMailOff className='size-6' aria-hidden />
					</span>
					<CardTitle className='font-heading text-xl'>
						Unsubscribe from ZenoxCore?
					</CardTitle>
					<CardDescription className='text-center'>
						You will stop receiving occasional notes on design, development and
						growth at <strong>{subscriber.email}</strong>.
					</CardDescription>
				</CardHeader>
				<CardContent className='flex flex-col gap-3'>
					<Button onClick={onConfirm} disabled={status === 'busy'}>
						{status === 'busy' ? 'Unsubscribing…' : 'Yes, unsubscribe me'}
					</Button>
					{status === 'error' ? (
						<p className='text-center text-sm text-destructive'>
							Something went wrong. Please try again.
						</p>
					) : null}
				</CardContent>
			</Card>
		);
	}

	return (
		<main className='section-light bg-background px-4 py-16 lg:py-24'>
			<div className='mx-auto w-full max-w-md' aria-live='polite'>
				{content}
			</div>
		</main>
	);
}
