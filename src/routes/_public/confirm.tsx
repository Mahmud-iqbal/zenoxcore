import { IconCheck, IconMailCheck } from '@tabler/icons-react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { pageSeo } from '@/lib/seo';
import { confirmSubscription } from '@/server/newsletter';

export const Route = createFileRoute('/_public/confirm')({
	head: () =>
		pageSeo({
			title: 'Confirm subscription — ZenoxCore',
			description: 'Confirm your ZenoxCore newsletter subscription.',
			path: '/confirm',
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
	// Use the validated value, never the raw location.search — a malformed link
	// must show the friendly card instead of throwing out of the loader.
	loaderDeps: ({ search }) => ({ token: search.token }),
	loader: ({ deps }) =>
		deps.token
			? confirmSubscription({ data: { token: deps.token } })
			: { ok: false, email: null, already: false },
	component: ConfirmPage,
});

function MessageCard({
	title,
	description,
	icon,
}: {
	title: string;
	description: React.ReactNode;
	icon: React.ReactNode;
}) {
	return (
		<Card className='border border-border bg-card shadow-sm'>
			<CardHeader className='items-center text-center'>
				{icon}
				<CardTitle className='font-heading text-xl'>{title}</CardTitle>
				<CardDescription className='text-center'>{description}</CardDescription>
			</CardHeader>
			<CardContent className='flex justify-center'>
				<Link to='/' className={buttonVariants({ variant: 'outline' })}>
					Back to the homepage
				</Link>
			</CardContent>
		</Card>
	);
}

function ConfirmPage() {
	const result = Route.useLoaderData();
	const successIcon = (
		<span className='flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
			<IconCheck className='size-6' aria-hidden />
		</span>
	);

	let content: React.ReactNode;

	if (result.ok && !result.already) {
		content = (
			<MessageCard
				icon={successIcon}
				title="You're subscribed."
				description={
					<>
						<strong>{result.email}</strong> is on the list. Welcome aboard —
						you'll hear from us occasionally, never too often.
					</>
				}
			/>
		);
	} else if (result.ok) {
		content = (
			<MessageCard
				icon={successIcon}
				title='Already confirmed'
				description={
					<>{result.email} was already on the list. Nothing else to do.</>
				}
			/>
		);
	} else {
		content = (
			<MessageCard
				icon={
					<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
						<IconMailCheck className='size-6' aria-hidden />
					</span>
				}
				title='Invalid or expired link'
				description='This activation link is no longer valid. Subscribe again from the homepage and we will send you a fresh one.'
			/>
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
