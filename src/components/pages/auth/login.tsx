import { IconBrandGoogle } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { authClient } from '@/lib/auth-client';

export function LoginPage({ redirectTo }: { redirectTo?: string }) {
	const [pending, setPending] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function handleGoogle() {
		setError(null);
		setPending(true);

		try {
			const result = await authClient.signIn.social({
				provider: 'google',
				callbackURL: redirectTo ?? '/dashboard',
			});
			if (result.error) {
				setError(result.error.message ?? 'Unable to start sign-in.');
				setPending(false);
			}
			// On success better-auth redirects the whole browser to Google.
		} catch {
			setError(
				'Network error while starting Google sign-in. Please try again.',
			);
			setPending(false);
		}
	}

	return (
		<section className='container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12'>
			<Card className='w-full max-w-md'>
				<CardHeader>
					<CardTitle>Sign in</CardTitle>
					<CardDescription>Continue with your Google account.</CardDescription>
				</CardHeader>
				<CardContent>
					<Button
						size='lg'
						className='w-full gap-2 font-medium'
						onClick={handleGoogle}
						disabled={pending}
					>
						<IconBrandGoogle className='size-4' />
						{pending ? 'Redirecting…' : 'Continue with Google'}
					</Button>

					{error ? (
						<p role='alert' className='text-sm text-destructive'>
							{error}
						</p>
					) : null}

					<p className='text-xs leading-relaxed text-muted-foreground'>
						We only use your Google account to identify you. No password
						required.
					</p>
				</CardContent>
			</Card>
		</section>
	);
}
