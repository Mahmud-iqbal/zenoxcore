import { ReactLenis } from 'lenis/react';
import { useRef } from 'react';
import 'lenis/dist/lenis.css'; // Import default layout styles

export function SmoothScroll({ children }: { children: React.ReactNode }) {
	// Optional: access the lenis instance directly if needed later
	// biome-ignore lint/suspicious/noExplicitAny: this is fine
	const lenisRef = useRef<any>(null);

	return (
		<ReactLenis
			root
			ref={lenisRef}
			options={{
				duration: 1.2,
				easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), // Custom inertia
				smoothWheel: true,
			}}
		>
			{children}
		</ReactLenis>
	);
}
