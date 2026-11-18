import { createFileRoute, Link } from '@tanstack/react-router';
import { PostsTable } from '@/components/pages/dashboard/blog/posts-table';
import { buttonVariants } from '@/components/ui/button';
import { getAdminPosts } from '@/server/admin/posts';

export const Route = createFileRoute('/dashboard/blog/')({
	loader: () => getAdminPosts(),
	component: BlogPostsPage,
});

function BlogPostsPage() {
	const posts = Route.useLoaderData();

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
					<PostsTable posts={posts} />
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
