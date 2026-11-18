import { createFileRoute, notFound } from '@tanstack/react-router';
import { PostForm } from '@/components/pages/dashboard/blog/post-form';
import type { PostFormValues } from '@/components/pages/dashboard/blog/schemas';
import { getAdminPost, updatePost } from '@/server/admin/posts';

export const Route = createFileRoute('/dashboard/blog/$id/edit')({
	loader: async ({ params }) => {
		const post = await getAdminPost({ data: { id: params.id } });
		if (!post) throw notFound();
		return post;
	},
	component: EditPostPage,
});

function EditPostPage() {
	const post = Route.useLoaderData();

	const defaults: PostFormValues = {
		title: post.title,
		slug: post.slug,
		excerpt: post.excerpt ?? '',
		body: post.body,
		category: post.category,
		tags: post.tags,
		coverImage: post.coverImage ?? '',
		coverImageAlt: post.coverImageAlt ?? '',
		status: post.status,
		featured: post.featured,
		authorName: post.authorName,
		authorRole: post.authorRole ?? '',
		authorCredentials: post.authorCredentials ?? '',
		authorSameAs: post.authorSameAs,
		metaTitle: post.metaTitle ?? '',
		metaDescription: post.metaDescription ?? '',
		canonicalUrl: post.canonicalUrl ?? '',
		ogImage: post.ogImage ?? '',
		focusKeyword: post.focusKeyword ?? '',
		shortAnswer: post.shortAnswer ?? '',
		keyTakeaways: post.keyTakeaways,
		faqs: post.faqs,
		speakable: post.speakable,
		reviewedBy: post.reviewedBy ?? '',
		reviewedAt: post.reviewedAt ?? '',
		sources: post.sources,
	};

	return (
		<main className='flex-1 bg-muted/25 px-4 py-8'>
			<div className='mx-auto max-w-6xl'>
				<div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
					<h1 className='font-heading text-2xl font-semibold'>Edit post</h1>
					<span className='text-sm text-muted-foreground'>
						/{post.slug} · {post.views} views
					</span>
				</div>
				<PostForm
					defaultValues={defaults}
					submitLabel='Save changes'
					onSubmit={async (values) => {
						await updatePost({ data: { ...values, id: post.id } });
					}}
				/>
			</div>
		</main>
	);
}
