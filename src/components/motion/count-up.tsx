import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type CountUpProps = {
	/** A value like `120+`, `98%`, `3.4x`, `4.9/5` or a plain number. */
	value: string | number;
	/** Animation length in milliseconds. */
	duration?: number;
	className?: string;
};

type ParsedValue = {
	prefix: string;
	target: number;
	decimals: number;
	suffix: string;
};

/** Split a display string into the parts needed to animate its number. */
function parseValue(raw: string): ParsedValue | null {
	const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/s);
	if (!match) return null;

	const [, prefix, numeric, suffix] = match;
	const normalized = numeric.replace(/,/g, '');
	const target = Number(normalized);
	if (!Number.isFinite(target)) return null;

	const decimals = normalized.includes('.')
		? normalized.split('.')[1].length
		: 0;

	return { prefix, target, decimals, suffix };
}

/** Deterministic formatting (no locale surprises between server and client). */
function formatNumber(value: number, decimals: number): string {
	const [integer, fraction] = value.toFixed(decimals).split('.');
	const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	return fraction ? `${grouped}.${fraction}` : grouped;
}

/**
 * Animated number that counts up from zero when it scrolls into view.
 *
 * Non-numeric values render as-is, and the final value is rendered on the
 * server so the page is correct without JavaScript. `prefers-reduced-motion`
 * skips the animation entirely.
 */
export function CountUp({ value, duration = 1600, className }: CountUpProps) {
	const raw = String(value);
	const parsed = useMemo(() => parseValue(raw), [raw]);

	const format = useCallback(
		(n: number) =>
			parsed
				? `${parsed.prefix}${formatNumber(n, parsed.decimals)}${parsed.suffix}`
				: raw,
		[parsed, raw],
	);

	const [display, setDisplay] = useState(() => format(parsed?.target ?? 0));
	const nodeRef = useRef<HTMLSpanElement>(null);

	useEffect(() => {
		if (!parsed) return;
		const node = nodeRef.current;
		if (!node) return;
		if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
			return;
		}

		let frame = 0;
		let cancelled = false;

		const animate = () => {
			setDisplay(format(0));
			const start = performance.now();
			const tick = (now: number) => {
				if (cancelled) return;
				const progress = Math.min((now - start) / duration, 1);
				// easeOutExpo — quick start, gentle finish.
				const eased = progress === 1 ? 1 : 1 - 10 ** (-10 * progress);
				setDisplay(format(parsed.target * eased));
				if (progress < 1) frame = requestAnimationFrame(tick);
			};
			frame = requestAnimationFrame(tick);
		};

		if (typeof IntersectionObserver === 'undefined') {
			animate();
			return () => {
				cancelled = true;
				cancelAnimationFrame(frame);
			};
		}

		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				animate();
			},
			{ threshold: 0, rootMargin: '0px 0px -40px 0px' },
		);
		observer.observe(node);

		return () => {
			cancelled = true;
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	}, [parsed, duration, format]);

	if (!parsed) return <span className={className}>{raw}</span>;

	return (
		<span ref={nodeRef} className={className}>
			<span className='sr-only'>{raw}</span>
			<span aria-hidden='true'>{display}</span>
		</span>
	);
}
