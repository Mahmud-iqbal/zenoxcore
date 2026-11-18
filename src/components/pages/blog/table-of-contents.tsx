import { cn } from 'cn';
import { useEffect, useRef, useState } from 'react';
import type { PostHeading } from './types';

export function TableOfContents({
	headings,
	bare = false,
}: {
	headings: PostHeading[];
	bare?: boolean;
}) {
	const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);
	const listRef = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				const visible = entries
					.filter((entry) => entry.isIntersecting)
					.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
				if (visible[0]) setActive(visible[0].target.id);
			},
			{ rootMargin: '-100px 0px -70% 0px' },
		);
		for (const heading of headings) {
			const element = document.getElementById(heading.id);
			if (element) observer.observe(element);
		}
		return () => observer.disconnect();
	}, [headings]);

	// Keep the current item visible inside the TOC itself when the article scrolls.
	useEffect(() => {
		const list = listRef.current;
		if (!list || !active) return;

		const link = list.querySelector<HTMLAnchorElement>(
			`a[href="#${CSS.escape(active)}"]`,
		);
		if (!link) return;

		const top = link.offsetTop;
		const bottom = top + link.offsetHeight;
		const margin = 8;

		if (top - margin < list.scrollTop) {
			list.scrollTo({ top: Math.max(0, top - margin), behavior: 'smooth' });
		} else if (bottom + margin > list.scrollTop + list.clientHeight) {
			list.scrollTo({
				top: bottom - list.clientHeight + margin,
				behavior: 'smooth',
			});
		}
	}, [active]);

	if (headings.length === 0) return null;

	return (
		<nav
			aria-label='On this page'
			className={cn(
				'rounded-xl border border-border bg-card p-5',
				bare && 'border-0 bg-transparent p-0',
			)}
		>
			<p className='text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
				On this page
			</p>
			<ul
				ref={listRef}
				className='relative mt-4 max-h-[78vh] space-y-1 overflow-y-auto pr-1'
			>
				{headings.map((heading) => (
					<li key={heading.id} className={heading.level === 3 ? 'pl-4' : ''}>
						<a
							href={`#${heading.id}`}
							aria-current={active === heading.id ? 'location' : undefined}
							className={`block rounded-md px-2 py-1.5 text-sm transition-colors ${
								active === heading.id
									? 'bg-primary/10 font-medium text-primary'
									: 'text-muted-foreground hover:text-foreground'
							}`}
						>
							{heading.text}
						</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
