import { IconArrowRight, IconClock, IconSearch } from '@tabler/icons-react';
import { Link, useRouter } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import type { MouseEvent } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
	getPageItems,
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from '@/components/ui/pagination';
import { Separator } from '@/components/ui/separator';
import { PostCard } from './post-card';
import {
	BLOG_AUTHOR,
	type PaginatedPosts,
	POST_CATEGORY_LABELS,
	type PostCategory,
	type PostSummary,
} from './types';

export type BlogIndexData = {
	posts: PaginatedPosts;
	categories: { category: PostCategory; count: number }[];
	featured: PostSummary | null;
	query: { page: number; category?: PostCategory; q?: string };
};

function initials(name: string) {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? '')
		.join('');
}

export function BlogIndex({ data }: { data: BlogIndexData }) {
	const { posts, categories, featured, query } = data;
	const router = useRouter();
	const showFeatured =
		query.page === 1 && !query.category && !query.q && featured;

	const goTo = (page: number) => (event: MouseEvent<HTMLAnchorElement>) => {
		event.preventDefault();
		void router.navigate({
			to: '/blog',
			search: { page, category: query.category, q: query.q },
		});
	};

	// Keep filters in the raw href too: new-tab clicks, copied links and
	// crawlers don't go through goTo().
	const pageHref = (page: number) => {
		const params = new URLSearchParams();
		params.set('page', String(page));
		if (query.category) params.set('category', query.category);
		if (query.q) params.set('q', query.q);
		return `?${params.toString()}`;
	};

	return (
		<main className='section-light bg-background pt-16 pb-24 lg:pt-20 lg:pb-32'>
			<h1 className='sr-only'>Blog — ZenoxCore</h1>
			<div className='container mx-auto px-4 sm:px-6 lg:px-8'>
				{/* Featured article */}
				{showFeatured ? (
					<section data-reveal aria-label='Featured article'>
						<Link
							to='/blog/$slug'
							params={{ slug: featured.slug }}
							className='block rounded-3xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
						>
							<Card className='gap-0 overflow-hidden border-border py-0 shadow-sm hover:border-primary/50'>
								<div className='grid lg:grid-cols-[1.1fr_0.9fr]'>
									<div className='relative min-h-64 overflow-hidden bg-muted lg:min-h-[28rem]'>
										{featured.coverImage ? (
											<Image
												src={featured.coverImage}
												alt={featured.coverImageAlt ?? featured.title}
												layout='fullWidth'
												className='absolute inset-0 h-full w-full object-cover'
											/>
										) : (
											<span className='absolute inset-0 flex items-center justify-center font-heading text-8xl font-semibold text-primary/40'>
												{featured.title.slice(0, 1)}
											</span>
										)}
										<Badge className='absolute top-6 left-6 bg-background/90 text-foreground shadow-sm backdrop-blur'>
											Featured · {POST_CATEGORY_LABELS[featured.category]}
										</Badge>
									</div>
									<CardContent className='flex flex-col justify-center gap-0 px-6 py-10 sm:px-10 lg:py-14'>
										<div className='flex flex-wrap items-center gap-3 text-xs text-muted-foreground'>
											<span>{POST_CATEGORY_LABELS[featured.category]}</span>
											<span
												className='size-1 rounded-full bg-border'
												aria-hidden
											/>
											<span className='inline-flex items-center gap-1'>
												<IconClock className='size-3.5' aria-hidden />
												{featured.readingMinutes} min read
											</span>
										</div>
										<h2 className='mt-5 font-heading text-2xl leading-tight font-semibold tracking-tight text-balance hover:text-primary sm:text-3xl lg:text-4xl'>
											{featured.title}
										</h2>
										{featured.excerpt ? (
											<p className='mt-5 leading-relaxed text-muted-foreground'>
												{featured.excerpt}
											</p>
										) : null}
										<div className='mt-8 flex flex-wrap items-center justify-between gap-4'>
											<div className='flex items-center gap-3'>
												<Avatar className='size-9 bg-black'>
													<AvatarImage
														src='/logo.png'
														alt=''
														className='object-contain p-1'
													/>
													<AvatarFallback className='bg-primary/10 text-xs font-semibold text-primary'>
														{initials(BLOG_AUTHOR.name)}
													</AvatarFallback>
												</Avatar>
												<span className='text-sm font-medium'>
													{BLOG_AUTHOR.name}
												</span>
											</div>
											<span className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary'>
												Read the article
												<IconArrowRight className='size-4' aria-hidden />
											</span>
										</div>
									</CardContent>
								</div>
							</Card>
						</Link>
					</section>
				) : null}

				{/* Filters */}
				<section className={showFeatured ? 'mt-16 lg:mt-20' : ''}>
					<div className='flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'>
						<form
							method='get'
							action='/blog'
							className='relative w-full max-w-md'
						>
							<IconSearch
								className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground'
								aria-hidden
							/>
							<Input
								type='search'
								name='q'
								defaultValue={query.q ?? ''}
								placeholder='Search articles...'
								aria-label='Search articles'
								className='h-11 bg-card pl-10'
							/>
							{query.category ? (
								<input type='hidden' name='category' value={query.category} />
							) : null}
						</form>
						<div className='-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0'>
							<Link
								to='/blog'
								search={{ page: 1, q: query.q }}
								className={buttonVariants({
									variant: query.category ? 'outline' : 'default',
									size: 'sm',
									className: 'rounded-full',
								})}
							>
								All
							</Link>
							{categories.map(({ category, count }) => (
								<Link
									key={category}
									to='/blog'
									search={{ page: 1, category, q: query.q }}
									className={buttonVariants({
										variant:
											query.category === category ? 'default' : 'outline',
										size: 'sm',
										className: 'rounded-full',
									})}
								>
									{POST_CATEGORY_LABELS[category]}
									<span className='ml-1.5 opacity-60'>{count}</span>
								</Link>
							))}
						</div>
					</div>

					<Separator className='mt-10' />

					<div className='mt-10 flex flex-wrap items-end justify-between gap-4'>
						<div>
							<p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
								The archive
							</p>
							<h2 className='mt-3 font-heading text-2xl font-semibold tracking-tight sm:text-3xl'>
								{showFeatured ? 'Latest articles' : 'All articles'}
							</h2>
						</div>
						<p className='text-sm text-muted-foreground'>
							{posts.total} {posts.total === 1 ? 'article' : 'articles'}
						</p>
					</div>

					{posts.items.length ? (
						<div
							data-reveal
							className='mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3'
						>
							{posts.items.map((post) => (
								<PostCard key={post.id} post={post} />
							))}
						</div>
					) : (
						<Card className='mt-8 border-dashed py-0'>
							<CardContent className='flex flex-col items-center px-6 py-16 text-center'>
								<span className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
									<IconSearch className='size-5' aria-hidden />
								</span>
								<p className='mt-4 font-medium'>No articles found</p>
								<p className='mt-1 text-sm text-muted-foreground'>
									Try a different search or category.
								</p>
								<Link
									to='/blog'
									search={{ page: 1 }}
									className={buttonVariants({
										variant: 'outline',
										size: 'sm',
										className: 'mt-6',
									})}
								>
									Clear filters
								</Link>
							</CardContent>
						</Card>
					)}

					{posts.totalPages > 1 ? (
						<div className='mt-14 space-y-2'>
							<Pagination>
								<PaginationContent>
									<PaginationItem>
										<PaginationPrevious
											iconOnly
											href={pageHref(Math.max(1, posts.page - 1))}
											onClick={goTo(Math.max(1, posts.page - 1))}
											disabled={posts.page <= 1}
										/>
									</PaginationItem>
									{getPageItems(posts.page, posts.totalPages).map((item) =>
										item === 'ellipsis-left' || item === 'ellipsis-right' ? (
											<PaginationItem key={item}>
												<PaginationEllipsis />
											</PaginationItem>
										) : (
											<PaginationItem key={item}>
												<PaginationLink
													href={pageHref(item)}
													onClick={goTo(item)}
													isActive={item === posts.page}
												>
													{item}
												</PaginationLink>
											</PaginationItem>
										),
									)}
									<PaginationItem>
										<PaginationNext
											iconOnly
											href={pageHref(
												Math.min(posts.totalPages, posts.page + 1),
											)}
											onClick={goTo(Math.min(posts.totalPages, posts.page + 1))}
											disabled={posts.page >= posts.totalPages}
										/>
									</PaginationItem>
								</PaginationContent>
							</Pagination>
							<p className='text-center text-xs text-muted-foreground'>
								Page {posts.page} of {posts.totalPages} · {posts.total} articles
							</p>
						</div>
					) : null}
				</section>
			</div>
		</main>
	);
}
