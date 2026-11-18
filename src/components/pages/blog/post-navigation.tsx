import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import type { PostSummary } from './types';

export function PostNavigation({
	newer,
	older,
}: {
	newer: PostSummary | null;
	older: PostSummary | null;
}) {
	if (!newer && !older) return null;

	return (
		<nav className='grid gap-4 border-t border-border pt-8 sm:grid-cols-2'>
			{older ? (
				<Link
					to='/blog/$slug'
					params={{ slug: older.slug }}
					className='group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50'
				>
					<p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
						<IconArrowLeft className='size-3.5' aria-hidden /> Previous article
					</p>
					<p className='mt-2 font-medium text-foreground group-hover:text-primary'>
						{older.title}
					</p>
				</Link>
			) : (
				<span />
			)}
			{newer ? (
				<Link
					to='/blog/$slug'
					params={{ slug: newer.slug }}
					className='group rounded-xl border border-border bg-card p-5 text-right transition-colors hover:border-primary/50'
				>
					<p className='flex items-center justify-end gap-1.5 text-xs text-muted-foreground'>
						Next article <IconArrowRight className='size-3.5' aria-hidden />
					</p>
					<p className='mt-2 font-medium text-foreground group-hover:text-primary'>
						{newer.title}
					</p>
				</Link>
			) : null}
		</nav>
	);
}
