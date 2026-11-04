import { IconCalendar, IconClock } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import type { BlogPostSummary } from '@/lib/blog';
import { formatMediumDate } from '@/lib/date';

/**
 * Shared listing card for the blog index and category archives so both
 * surfaces stay visually identical for readers and crawlers.
 */
export function PostCard({
	post,
	eager,
}: {
	post: BlogPostSummary;
	eager?: boolean;
}) {
	return (
		<article className='group flex flex-col'>
			<Link
				to='/blog/$slug'
				params={{ slug: post.slug }}
				className='overflow-hidden rounded-2xl border border-border bg-card/60'
			>
				{post.coverImageUrl ? (
					<img
						src={post.coverImageUrl}
						alt={post.coverImageAlt || post.title}
						loading={eager ? 'eager' : 'lazy'}
						className='aspect-16/10 w-full object-cover transition duration-500 group-hover:scale-[1.03]'
					/>
				) : (
					<div className='flex aspect-16/10 w-full items-center justify-center bg-linear-to-br from-primary/25 via-card to-card font-heading text-2xl tracking-[0.24em] text-primary/70'>
						ZENOX
					</div>
				)}
			</Link>

			<div className='mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground'>
				{post.category ? (
					<Link
						to='/blog/category/$slug'
						params={{ slug: post.category.slug }}
						className='font-medium text-primary hover:underline'
					>
						{post.category.name}
					</Link>
				) : null}
				{post.publishedAt ? (
					<span className='flex items-center gap-1'>
						<IconCalendar className='size-3.5' aria-hidden />
						<time dateTime={post.publishedAt}>
							{formatMediumDate(post.publishedAt)}
						</time>
					</span>
				) : null}
				<span className='flex items-center gap-1'>
					<IconClock className='size-3.5' aria-hidden />
					{post.readingMinutes} min read
				</span>
			</div>

			<h2 className='mt-2 text-xl font-semibold leading-snug text-balance'>
				<Link
					to='/blog/$slug'
					params={{ slug: post.slug }}
					className='transition-colors hover:text-primary'
				>
					{post.title}
				</Link>
			</h2>

			{post.excerpt ? (
				<p className='mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground'>
					{post.excerpt}
				</p>
			) : null}

			{post.tags.length > 0 ? (
				<ul className='mt-3 flex flex-wrap gap-1.5'>
					{post.tags.slice(0, 3).map((tag) => (
						<li
							key={tag}
							className='rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground'
						>
							{tag}
						</li>
					))}
				</ul>
			) : null}
		</article>
	);
}
