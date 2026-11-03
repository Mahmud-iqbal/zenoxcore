import { IconLogout } from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { cn } from 'cn';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import type { SessionUser } from '@/lib/auth-types';

function initials(value: string): string {
	return value
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join('');
}

export function AuthAction({ session }: { session: SessionUser | null }) {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	if (!session) {
		return (
			<Link
				to='/login'
				preload='intent'
				className={cn(buttonVariants({ variant: 'outline' }))}
			>
				Sign in
			</Link>
		);
	}

	async function handleSignOut() {
		setPending(true);
		try {
			await authClient.signOut();
			await router.invalidate();
			await router.navigate({ to: '/', replace: true });
		} catch {
			toast.error('Could not sign out. Please try again.');
		} finally {
			setPending(false);
		}
	}

	return (
		<div className='flex items-center gap-2'>
			<Avatar>
				<AvatarImage
					src={session.image ?? undefined}
					alt={session.name || 'User avatar'}
				/>
				<AvatarFallback>
					{initials(session.name || session.email)}
				</AvatarFallback>
			</Avatar>
			<Button
				variant='ghost'
				size='sm'
				disabled={pending}
				onClick={handleSignOut}
			>
				<IconLogout className='size-4' />
				<span className='hidden sm:inline'>Sign out</span>
			</Button>
		</div>
	);
}
