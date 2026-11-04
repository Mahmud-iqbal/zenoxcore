// Shared hook for the blog editor: warn before leaving with unsaved edits.
// SPA navigation is intercepted by the router; refresh/close by the browser.
import { useBlocker } from '@tanstack/react-router';
import { useEffect } from 'react';

export function useUnsavedChangesGuard(isDirty: boolean, saving: boolean) {
	useBlocker({
		shouldBlockFn: () => {
			if (!isDirty || saving) return false;
			return !window.confirm('You have unsaved changes. Leave without saving?');
		},
	});

	useEffect(() => {
		if (!isDirty) return;
		const handler = (event: BeforeUnloadEvent) => {
			event.preventDefault();
		};
		window.addEventListener('beforeunload', handler);
		return () => window.removeEventListener('beforeunload', handler);
	}, [isDirty]);
}
