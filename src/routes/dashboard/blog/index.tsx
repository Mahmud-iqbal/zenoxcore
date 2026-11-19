import { createFileRoute, Link } from '@tanstack/react-router';
import { PostsTable } from '@/components/pages/dashboard/blog/posts-table';
import { buttonVariants } from '@/components/ui/button';
import { getAdminPostsPage } from '@/server/admin/posts';

type BlogSearch = {
	page?: number;
	q?: string;
	status?: 'draft' | 'published';
};

export const Route = createFileRoute('/dashboard/blog/')({
	validateSearch: (search: Record<string, unknown>): BlogSearch => {
		const page = Number(search.page);
		const q = String(search.q ?? '')
			.trim()
			.slice(0, 100);
		const status = String(search.status ?? '');
		return {
			page:
				Number.isFinite(page) && page > 0
					? Math.min(Math.floor(page), 500)
					: undefined,
			q: q || undefined,
			status: status === 'draft' || status === 'published' ? status : undefined,
		};
	},
	loaderDeps: ({ search }) => ({
		page: search.page ?? 1,
		q: search.q,
		status: search.status,
	}),
	loader: ({ deps }) =>
		getAdminPostsPage({
			data: { page: deps.page, q: deps.q, status: deps.status },
		}),
	component: BlogPostsPage,
});

function BlogPostsPage() {
	const { items, page, perPage, total, totalPages } = Route.useLoaderData();
	const { q, status } = Route.useSearch();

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
						q={q}
						status={status}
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
