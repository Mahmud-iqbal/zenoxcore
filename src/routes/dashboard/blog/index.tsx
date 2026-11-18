import { createFileRoute, Link } from '@tanstack/react-router';
import { PostsTable } from '@/components/pages/dashboard/blog/posts-table';
import { buttonVariants } from '@/components/ui/button';
import { getAdminPostsPage } from '@/server/admin/posts';

type BlogSearch = { page?: number };

export const Route = createFileRoute('/dashboard/blog/')({
	validateSearch: (search: Record<string, unknown>): BlogSearch => {
		const page = Number(search.page);
		return {
			page: Number.isFinite(page) && page > 0 ? Math.floor(page) : undefined,
		};
	},
	loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
	loader: ({ deps }) => getAdminPostsPage({ data: { page: deps.page } }),
	component: BlogPostsPage,
});

function BlogPostsPage() {
	const { items, page, perPage, total, totalPages } = Route.useLoaderData();

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='flex items-end justify-between gap-4'>
					<div>
						<h1 className='font-heading text-2xl font-semibold'>Blog posts</h1>
						<p className='mt-1 text-sm text-muted-foreground'>
							Write, optimise and publish articles for the site.
						</p>
					</div>
					<Link to='/dashboard/blog/new' className={buttonVariants()}>
						New post
					</Link>
				</div>
				<div className='mt-8 space-y-4'>
					<PostsTable
						posts={items}
						page={page}
						perPage={perPage}
						total={total}
						totalPages={totalPages}
					/>
					<Link
						to='/dashboard/blog/categories'
						className='inline-block text-sm text-muted-foreground hover:text-primary'
					>
						View categories →
					</Link>
				</div>
			</div>
		</main>
	);
}
