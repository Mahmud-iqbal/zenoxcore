import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { PostEditorPage } from '@/components/pages/dashboard/blog/post-editor';
import { buttonVariants } from '@/components/ui/button';
import { SITE_NAME, seo } from '@/lib/seo';
import { cn } from '@/lib/utils';
import { getAdminPostFn, listAdminCategoriesFn } from '@/server/blog/functions';
import { listServiceCategoriesFn } from '@/server/services/functions';

export const Route = createFileRoute('/dashboard/blog/$id/edit')({
	loader: async ({ params }) => {
		const id = Number.parseInt(params.id, 10);
		if (!Number.isInteger(id) || id < 1) throw notFound();

		const [post, categories, serviceCategories] = await Promise.all([
			getAdminPostFn({ data: { id } }),
			listAdminCategoriesFn(),
			listServiceCategoriesFn(),
		]);
		if (!post) throw notFound();

		return { post, categories, serviceCategories };
	},
	head: ({ loaderData }) =>
		seo({
			title: `${loaderData?.post.title ?? 'Edit post'} | Dashboard | ${SITE_NAME}`,
			description: 'Edit a ZenoxCore blog article.',
			path: '/dashboard/blog',
			noindex: true,
		}),
	component: EditPostRoute,
	notFoundComponent: PostNotFound,
});

function EditPostRoute() {
	const { post, categories, serviceCategories } = Route.useLoaderData();
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<PostEditorPage
				categories={categories}
				serviceCategories={serviceCategories}
				post={post}
			/>
		</div>
	);
}

function PostNotFound() {
	return (
		<div className='flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center'>
			<h1 className='font-heading text-2xl font-semibold'>Post not found</h1>
			<p className='text-sm text-muted-foreground'>
				That post may have been deleted.
			</p>
			<Link to='/dashboard/blog' className={cn(buttonVariants(), 'mt-2')}>
				Back to posts
			</Link>
		</div>
	);
}
