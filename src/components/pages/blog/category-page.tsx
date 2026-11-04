import { IconArrowLeft } from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';
import { CtaBand } from '@/components/pages/services/cta-brand';
import type { BlogCategory, BlogPostSummary, Paginated } from '@/lib/blog';
import { Pagination } from './blog-page';
import { PostCard } from './post-card';

type Props = {
	category: BlogCategory;
	posts: Paginated<BlogPostSummary>;
	page: number;
};

export function CategoryPage({ category, posts, page }: Props) {
	return (
		<div>
			<section className='relative overflow-hidden border-b border-border'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div className='relative container mx-auto px-4 pt-12 pb-14 lg:pt-16'>
					<Link
						to='/blog'
						className='inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground'
					>
						<IconArrowLeft className='size-4' aria-hidden />
						All articles
					</Link>
					<p className='mt-10 font-mono text-xs tracking-[0.3em] text-primary uppercase'>
						Collection
					</p>
					<h1 className='mt-3 text-4xl font-semibold tracking-tight text-balance md:text-6xl'>
						{category.name}
					</h1>
					<p className='mt-4 max-w-xl text-lg text-muted-foreground'>
						{posts.total} article{posts.total === 1 ? '' : 's'} in this
						collection.
					</p>
				</div>
			</section>

			<section className='container mx-auto px-4 py-16'>
				{posts.items.length === 0 ? (
					<p className='rounded-2xl border border-border bg-card/60 p-8 text-muted-foreground'>
						No published articles in this collection yet.
					</p>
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
								to='/blog/category/$slug'
								params={{ slug: category.slug }}
							/>
						) : null}
					</>
				)}
			</section>

			<CtaBand />
		</div>
	);
}
