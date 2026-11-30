import { useCallback } from 'react';
import { useSidebar } from '@/components/ui/sidebar';

/**
 * Click handler for navigation links in the dashboard sidebar. Dismisses the
 * mobile sheet so the new route isn't left behind an open sidebar; a no-op on
 * desktop, where the sidebar stays expanded/collapsed as configured.
 */
export function useCloseMobileSidebar() {
	const { isMobile, setOpenMobile } = useSidebar();

	return useCallback(() => {
		if (isMobile) setOpenMobile(false);
	}, [isMobile, setOpenMobile]);
}
