import { IconArrowUpRight, IconClock } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { POST_CATEGORY_LABELS, type PostSummary } from './types';

export function PostCard({
	post,
	featured = false,
}: {
	post: PostSummary;
	featured?: boolean;
}) {
	return (
		<Link
			to='/blog/$slug'
			params={{ slug: post.slug }}
			className='group block h-full rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
		>
			<Card className='h-full gap-0 overflow-hidden border-border py-0 hover:border-primary/50'>
				<div className='relative aspect-[4/3] overflow-hidden bg-muted'>
					{post.coverImage ? (
						<Image
							src={post.coverImage}
							alt={post.coverImageAlt ?? post.title}
							layout='fullWidth'
							loading='lazy'
							className='h-full w-full object-cover'
						/>
					) : (
						<span className='flex h-full items-center justify-center font-heading text-6xl font-semibold text-primary/50'>
							{post.title.slice(0, 1)}
						</span>
					)}
					<Badge className='absolute top-4 left-4 bg-background/90 text-foreground shadow-sm backdrop-blur'>
						{POST_CATEGORY_LABELS[post.category]}
					</Badge>
				</div>

				<CardContent className='flex flex-1 flex-col gap-0 px-6 pt-6 pb-5'>
					<div className='flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground'>
						<span>{POST_CATEGORY_LABELS[post.category]}</span>
						<span className='size-1 rounded-full bg-border' aria-hidden />
						<span className='inline-flex items-center gap-1'>
							<IconClock className='size-3.5' aria-hidden />
							{post.readingMinutes} min read
						</span>
					</div>
					<h3 className='mt-4 line-clamp-2 font-heading text-lg leading-snug font-semibold tracking-tight text-foreground group-hover:text-primary'>
						{post.title}
					</h3>
					{post.excerpt ? (
						<p className='mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground'>
							{post.excerpt}
						</p>
					) : null}
				</CardContent>

				<CardFooter className='justify-between border-t border-border px-6 py-4'>
					<span className='text-sm font-medium text-foreground'>
						{featured ? 'Read the feature' : 'Read article'}
					</span>
					<IconArrowUpRight className='size-4 text-primary' aria-hidden />
				</CardFooter>
			</Card>
		</Link>
	);
}
