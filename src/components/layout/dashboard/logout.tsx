import { IconLogout } from '@tabler/icons-react';
import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { authClient } from '@/lib/auth-client';

export function SignOut({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	const handleSignOut = async () => {
		setPending(true);

		try {
			await authClient.signOut();
			// Re-run loaders (including __root) so the session is reflected, then go home.
			await router.invalidate();
			await router.navigate({ to: '/', replace: true });
		} catch (error) {
			console.error('Failed to sign out:', error);
			setPending(false);
		}
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Are you sure?</AlertDialogTitle>
					<AlertDialogDescription>
						You will be signed out and your server session will be cleared.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
					<AlertDialogAction
						variant='destructive'
						onClick={handleSignOut}
						disabled={pending}
					>
						<IconLogout />
						{pending ? 'Signing out…' : 'Sign Out'}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
