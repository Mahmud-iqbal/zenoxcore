import { createFileRoute, notFound, redirect } from '@tanstack/react-router';
import { PostDetail, PostNotFound } from '@/components/pages/blog/post-detail';
import {
	absoluteUrl,
	blogPostingSchema,
	breadcrumbSchema,
	faqSchema,
	jsonLd,
	SITE_NAME,
	seo,
} from '@/lib/seo';
import { getPostForPublicHtmlFn } from '@/server/blog/functions';
import { listPublicServiceCategoriesFn } from '@/server/services/functions';

/** Keep SERP snippets inside the usual 155–160 character window. */
function clampDescription(value: string | null | undefined): string {
	const description = value?.trim();
	if (!description) return '';
	return description.length > 160
		? `${description.slice(0, 157).trimEnd()}…`
		: description;
}

export const Route = createFileRoute('/__public/blog/$slug')({
	loader: async ({ params }) => {
		const result = await getPostForPublicHtmlFn({
			data: { slug: params.slug },
		});

		// A renamed slug keeps its indexed URL alive with a permanent redirect.
		if (result.kind === 'redirect') {
			throw redirect({
				to: '/blog/$slug',
				params: { slug: result.toSlug },
				replace: true,
				statusCode: 301,
			});
		}
		if (result.kind === 'missing') throw notFound();

		const serviceCategories = await listPublicServiceCategoriesFn();
		return { result, serviceCategories };
	},
	head: ({ loaderData }) => {
		const result = loaderData?.result;
		if (!result || result.kind !== 'post') {
			return seo({
				title: `Article not found | ${SITE_NAME}`,
				description:
					'That article does not exist or has moved. Browse the ZenoxCore blog instead.',
				path: '/blog',
				noindex: true,
			});
		}

		const { post, isPreview } = result;
		const plainTitle = post.metaTitle || post.title;
		const title = `${plainTitle} | ${SITE_NAME}`;
		const description =
			clampDescription(post.metaDescription || post.excerpt) ||
			`Read ${post.title} on the ZenoxCore blog.`;
		const image = post.ogImageUrl || post.coverImageUrl || undefined;
		const page = seo({
			title,
			description,
			path: `/blog/${post.slug}`,
			type: 'article',
			noindex: isPreview || post.noindex,
			image,
			imageAlt: post.coverImageAlt || plainTitle,
			canonical: post.canonicalUrl || undefined,
		});

		return {
			...page,
			meta: [
				...page.meta,
				...(post.publishedAt
					? [{ property: 'article:published_time', content: post.publishedAt }]
					: []),
				{ property: 'article:modified_time', content: post.updatedAt },
				...(post.category
					? [{ property: 'article:section', content: post.category.name }]
					: []),
				...[post.focusKeyword, ...post.seoKeywords, ...post.tags]
					.filter((value): value is string => Boolean(value))
					.map((value) => ({ property: 'article:tag', content: value })),
				{
					property: 'article:author',
					content: post.authorName || SITE_NAME,
				},
			],
			links: [
				...page.links,
				...(isPreview
					? []
					: [
							{
								rel: 'alternate',
								type: 'text/markdown',
								href: absoluteUrl(`/md/blog/${post.slug}`),
							},
						]),
			],
			scripts: [
				jsonLd(
					blogPostingSchema({
						title: post.title,
						description: description || undefined,
						slug: post.slug,
						publishedAt: post.publishedAt,
						updatedAt: post.updatedAt,
						authorName: post.authorName,
						image: image ?? null,
						imageAlt: post.coverImageAlt,
						keywords: [
							...(post.focusKeyword ? [post.focusKeyword] : []),
							...post.seoKeywords,
							...post.tags,
						],
						section: post.category?.name ?? null,
						takeaways: post.keyTakeaways,
					}),
				),
				jsonLd(
					breadcrumbSchema([
						{ name: 'Home', path: '/' },
						{ name: 'Blog', path: '/blog' },
						...(post.category
							? [
									{
										name: post.category.name,
										path: `/blog/category/${post.category.slug}`,
									},
								]
							: []),
						{ name: post.title, path: `/blog/${post.slug}` },
					]),
				),
				...(post.faq.length > 0 ? [jsonLd(faqSchema(post.faq))] : []),
			],
		};
	},
	component: PostRoute,
	notFoundComponent: PostNotFound,
});

function PostRoute() {
	const { result, serviceCategories } = Route.useLoaderData();
	return <PostDetail data={result} serviceCategories={serviceCategories} />;
}
