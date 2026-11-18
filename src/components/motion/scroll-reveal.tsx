import { useEffect } from 'react';

/**
 * Site-wide scroll reveal controller.
 *
 * Mounted once in the public layout. It watches every `[data-reveal]` element
 * and flips `data-visible` when it enters the viewport; the motion itself lives
 * in CSS (see styles.css). Elements already on screen reveal immediately on
 * mount, which gives the first screen a soft entrance with no separate API.
 *
 * A MutationObserver re-scans after DOM changes, so client-side navigation and
 * state-driven content (tabs, filters) are covered without re-mounting.
 */
export function ScrollReveal() {
	useEffect(() => {
		const reduceMotion = window.matchMedia?.(
			'(prefers-reduced-motion: reduce)',
		).matches;

		const io =
			typeof IntersectionObserver === 'undefined'
				? null
				: new IntersectionObserver(
						(entries) => {
							for (const entry of entries) {
								if (!entry.isIntersecting) continue;
								const el = entry.target as HTMLElement;
								el.dataset.visible = 'true';
								io?.unobserve(el);
							}
						},
						{ threshold: 0, rootMargin: '0px 0px -40px 0px' },
					);

		const scan = () => {
			const targets = document.querySelectorAll<HTMLElement>(
				'[data-reveal]:not([data-visible])',
			);
			for (const el of targets) {
				// Optional per-element stagger, declared in markup.
				const delay = el.dataset.revealDelay;
				if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);

				if (reduceMotion || !io) {
					el.dataset.visible = 'true';
				} else {
					io.observe(el);
				}
			}
		};

		scan();

		if (reduceMotion || !io) return;

		const mutations = new MutationObserver(scan);
		mutations.observe(document.body, { childList: true, subtree: true });

		return () => {
			mutations.disconnect();
			io.disconnect();
		};
	}, []);

	return null;
}
