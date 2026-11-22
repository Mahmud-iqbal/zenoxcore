import { toFaqs, toSources } from '@/components/pages/blog/types';
import { db } from '@/server/db';
import type { FullSeoPost, SeoPost } from '@/server/seo-render';

type SeoRow = {
	slug: string;
	title: string;
	excerpt: string | null;
	tags: string[];
	coverImage: string | null;
	publishedAt: Date | null;
	updatedAt: Date;
};

function toSeoPost(row: SeoRow): SeoPost {
	return {
		slug: row.slug,
		title: row.title,
		excerpt: row.excerpt,
		tags: row.tags,
		coverImage: row.coverImage,
		publishedAt: row.publishedAt?.toISOString() ?? null,
		updatedAt: row.updatedAt.toISOString(),
	};
}

const SEO_SELECT = {
	slug: true,
	title: true,
	excerpt: true,
	tags: true,
	coverImage: true,
	publishedAt: true,
	updatedAt: true,
} as const;

/** Published posts for sitemap.xml, RSS and llms.txt. */
export async function getSeoPosts(): Promise<SeoPost[]> {
	const posts = await db.post.findMany({
		where: { status: 'published' },
		orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
		select: SEO_SELECT,
	});

	return posts.map(toSeoPost);
}

/** Full published posts for the plain-text llms-full.txt reference. */
export async function getFullSeoPosts(): Promise<FullSeoPost[]> {
	const posts = await db.post.findMany({
		where: { status: 'published' },
		orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
		select: {
			...SEO_SELECT,
			body: true,
			shortAnswer: true,
			keyTakeaways: true,
			faqs: true,
			sources: true,
			authorName: true,
			reviewedBy: true,
			reviewedAt: true,
		},
	});

	return posts.map((post) => ({
		...toSeoPost(post),
		body: post.body,
		shortAnswer: post.shortAnswer,
		keyTakeaways: post.keyTakeaways,
		faqs: toFaqs(post.faqs),
		sources: toSources(post.sources),
		authorName: post.authorName,
		reviewedBy: post.reviewedBy,
		reviewedAt: post.reviewedAt?.toISOString() ?? null,
	}));
}

export type { FullSeoPost, SeoPost } from '@/server/seo-render';
export {
	renderBlogLlmsSection,
	renderLlmsFullTxt,
	renderRssFeed,
	renderSitemapXml,
} from '@/server/seo-render';
