import { IconArrowLeft, IconArrowRight, IconRss } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-brand';
import { buttonVariants } from '@/components/ui/button';
import type { BlogCategory, BlogPostSummary, Paginated } from '@/lib/blog';
import { cn } from '@/lib/utils';
import { PostCard } from './post-card';

type Props = {
	posts: Paginated<BlogPostSummary>;
	categories: BlogCategory[];
	page: number;
};

export function BlogPage({ posts, categories, page }: Props) {
	return (
		<div>
			<section className='relative overflow-hidden'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-56 left-1/4 h-120 w-4xl rounded-full bg-primary/30 blur-[140px]'
				/>
				<div className='relative container mx-auto px-4 pt-16 pb-12 lg:pt-24'>
					<p className='font-mono text-xs tracking-[0.3em] text-primary uppercase'>
						Insights
					</p>
					<h1 className='mt-4 max-w-3xl bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-5xl font-semibold tracking-tight text-balance text-transparent md:text-7xl'>
						Ideas, craft and what we learn building.
					</h1>
					<p className='mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
						Practical notes on web development, software, AI, automation and
						growth from the ZenoxCore team.
					</p>

					<div className='mt-8 flex flex-wrap items-center gap-3'>
						{categories.map((category) => (
							<Link
								key={category.id}
								to='/blog/category/$slug'
								params={{ slug: category.slug }}
								className='rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary'
							>
								{category.name}
							</Link>
						))}
						<a
							href='/feed.xml'
							className='inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary'
						>
							<IconRss className='size-3.5' aria-hidden />
							RSS feed
						</a>
					</div>
				</div>
			</section>

			<section className='container mx-auto px-4 pb-20'>
				{posts.items.length === 0 ? (
					<EmptyState />
				) : (
					<>
						<div className='grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3'>
							{posts.items.map((post) => (
								<PostCard key={post.id} post={post} eager={page === 1} />
							))}
						</div>
						{posts.totalPages > 1 ? (
							<Pagination
								page={page}
								totalPages={posts.totalPages}
								to='/blog'
								params={{}}
							/>
						) : null}
					</>
				)}
			</section>

			<CtaBand />
		</div>
	);
}

function EmptyState() {
	return (
		<div className='mx-auto max-w-2xl rounded-3xl border border-border bg-card/60 p-8 text-center md:p-12'>
			<p className='font-mono text-xs tracking-[0.3em] text-primary uppercase'>
				Coming soon
			</p>
			<h2 className='mt-4 text-2xl font-semibold tracking-tight text-balance md:text-3xl'>
				The first articles are on the way.
			</h2>
			<p className='mt-4 text-muted-foreground'>
				We are writing about the work behind the work — decisions, tradeoffs and
				lessons from building digital products.
			</p>
			<Link to='/services' className={cn(buttonVariants(), 'mt-8')}>
				Explore our services
			</Link>
		</div>
	);
}

export function Pagination({
	page,
	totalPages,
	to,
	params,
}: {
	page: number;
	totalPages: number;
	to: '/blog' | '/blog/category/$slug';
	params: { slug?: string };
}) {
	const linkProps =
		to === '/blog'
			? ({ to } as const)
			: ({ to, params: { slug: params.slug ?? '' } } as const);

	return (
		<nav
			aria-label='Blog pages'
			className='mt-16 flex items-center justify-between gap-4 border-t border-border pt-6'
		>
			{page > 1 ? (
				<Link
					{...linkProps}
					search={{ page: Math.max(1, page - 1) }}
					className='inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline'
				>
					<IconArrowLeft className='size-4' aria-hidden />
					Newer posts
				</Link>
			) : (
				<span />
			)}
			<span className='text-sm text-muted-foreground'>
				Page {page} of {totalPages}
			</span>
			{page < totalPages ? (
				<Link
					{...linkProps}
					search={{ page: page + 1 }}
					className='inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline'
				>
					Older posts
					<IconArrowRight className='size-4' aria-hidden />
				</Link>
			) : (
				<span />
			)}
		</nav>
	);
}
