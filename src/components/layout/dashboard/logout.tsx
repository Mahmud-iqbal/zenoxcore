import { IconLogout } from '@tabler/icons-react';
import { useRouter } from '@tanstack/react-router';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

export function SignOut({ className }: { className?: string }) {
	const router = useRouter();

	const handleSignOut = async () => {
		try {
			await authClient.signOut();
			// Re-run loaders (including __root) so the session is reflected, then go home.
			await router.invalidate();
			await router.navigate({ to: '/', replace: true });
		} catch (error) {
			console.error('Failed to sign out:', error);
		}
	};

	return (
		<AlertDialog>
			<AlertDialogTrigger>
				<div
					className={cn(
						'w-full flex items-center gap-2 px-2 py-1.5 text-sm group cursor-pointer hover:bg-destructive hover:text-white rounded-sm transition-colors',
						className,
					)}
				>
					<IconLogout className='mr-2 h-4 w-4 text-destructive group-hover:text-white' />
					Sign Out
				</div>
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Are you sure?</AlertDialogTitle>
					<AlertDialogDescription>
						You will be signed out and your server session will be cleared.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction>
						<Button variant='destructive' onClick={handleSignOut}>
							<IconLogout />
							Sign Out
						</Button>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
