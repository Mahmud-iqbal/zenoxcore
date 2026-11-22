import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { PostDetailPage } from '@/components/pages/blog/post-detail';
import { POST_CATEGORY_LABELS } from '@/components/pages/blog/types';
import { NotFoundPage } from '@/components/pages/not-found';
import {
	blogPostingSchema,
	breadcrumbSchema,
	faqPageSchema,
	pageSeo,
} from '@/lib/seo';
import { listApprovedComments } from '@/server/comments';
import { getPublishedPostBySlug } from '@/server/posts';

export const Route = createFileRoute('/_public/blog/$slug')({
	notFoundComponent: NotFoundPage,
	loader: async ({ params }) => {
		const result = await getPublishedPostBySlug({
			data: { slug: params.slug },
		});
		if (!result) throw notFound();
		if (result.redirectTo) {
			throw redirect({
				to: '/blog/$slug',
				params: { slug: result.redirectTo },
				statusCode: 301,
			});
		}
		const comments = await listApprovedComments({
			data: { postId: result.post.id },
		});
		return { ...result, comments };
	},
	head: ({ loaderData }) => {
		const result = loaderData;
		if (!result) {
			return pageSeo({
				title: 'Article not found — ZenoxCore',
				description: 'This article could not be found.',
				path: '/blog',
				noindex: true,
			});
		}

		const post = result.post;
		const path = `/blog/${post.slug}`;
		const section = POST_CATEGORY_LABELS[post.category];
		// Dashboard fields may hold empty strings; treat them as "not set".
		const metaDescription = post.metaDescription?.trim();
		const metaTitle = post.metaTitle?.trim();
		const canonicalUrl = post.canonicalUrl?.trim();
		const ogImage = post.ogImage?.trim();
		const description =
			metaDescription ||
			post.excerpt ||
			post.shortAnswer ||
			`Read ${post.title} from ZenoxCore.`;

		const seo = pageSeo({
			title: metaTitle || `${post.title} — ZenoxCore`,
			description,
			path: canonicalUrl || path,
			type: 'article',
			image: ogImage || post.coverImage || undefined,
			keywords: post.tags,
			author: post.authorName,
			schema: [
				blogPostingSchema({
					title: post.title,
					description,
					path,
					image: ogImage || post.coverImage,
					datePublished: post.createdAt,
					dateModified: post.updatedAt,
					section,
					tags: post.tags,
					authorName: post.authorName,
					authorRole: post.authorRole,
					authorCredentials: post.authorCredentials,
					authorSameAs: post.authorSameAs,
					reviewedBy: post.reviewedBy,
					reviewedAt: post.reviewedAt,
					sources: post.sources,
					speakable: post.speakable,
				}),
				breadcrumbSchema([
					{ name: 'Home', path: '/' },
					{ name: 'Blog', path: '/blog' },
					{ name: section, path: `/blog?category=${post.category}` },
					{ name: post.title, path },
				]),
				...(post.faqs.length ? [faqPageSchema(post.faqs)] : []),
			],
		});

		return {
			...seo,
			links: [
				...seo.links,
				{
					rel: 'alternate',
					type: 'application/rss+xml',
					href: '/feed.xml',
				},
			],
		};
	},
	component: PostRoute,
});

function PostRoute() {
	const { post, related, comments } = Route.useLoaderData();
	return <PostDetailPage post={post} related={related} comments={comments} />;
}
