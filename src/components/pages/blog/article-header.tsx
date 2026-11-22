import { IconArrowLeft } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { ShareButtons } from './share-buttons';
import { BLOG_AUTHOR, POST_CATEGORY_LABELS, type PostDetail } from './types';

function authorName(post: PostDetail) {
	return post.authorName || BLOG_AUTHOR.name;
}

function relativeUpdate(post: PostDetail) {
	try {
		return formatDistanceToNow(new Date(post.updatedAt), {
			addSuffix: true,
		});
	} catch {
		return 'recently';
	}
}

function UpdatedByline({ post }: { post: PostDetail }) {
	return (
		<p
			suppressHydrationWarning
			className='mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base'
		>
			This article was last updated by{' '}
			<span className='font-medium text-foreground'>{authorName(post)}</span>{' '}
			{relativeUpdate(post)}.
		</p>
	);
}

function CoverImage({ post }: { post: PostDetail }) {
	if (!post.coverImage) return null;
	return (
		<div className='mt-7 aspect-video w-full overflow-hidden rounded-2xl border border-border bg-muted sm:aspect-3/1'>
			<Image
				src={post.coverImage}
				alt={post.coverImageAlt ?? post.title}
				layout='fullWidth'
				loading='eager'
				fetchPriority='high'
				className='h-full w-full object-cover'
			/>
		</div>
	);
}

export function ArticleHeader({
	post,
	path,
}: {
	post: PostDetail;
	path: string;
}) {
	return (
		<header data-reveal className='pt-10 pb-8 lg:pt-14 lg:pb-12'>
			<div className='container mx-auto max-w-5xl px-4 sm:px-6'>
				<Link
					to='/blog'
					search={{ page: 1 }}
					className='mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary'
				>
					<IconArrowLeft className='size-4' aria-hidden />
					All articles
				</Link>

				<h1 className='max-w-4xl font-heading text-3xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl'>
					{post.title}
				</h1>
				<UpdatedByline post={post} />

				<CoverImage post={post} />

				<div className='mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-border py-3 text-xs text-muted-foreground'>
					<Badge variant='outline' className='gap-2 bg-card/60 px-3 py-1'>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						{POST_CATEGORY_LABELS[post.category]}
					</Badge>
					<span>{post.readingMinutes} min read</span>
					<div className='ml-auto'>
						<ShareButtons title={post.title} path={path} compact />
					</div>
				</div>
			</div>
		</header>
	);
}
