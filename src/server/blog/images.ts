// src/server/blog/images.ts
// Server-only cleanup for Cloudinary assets that belong to deleted posts.
//
// Only URLs served from our Cloudinary cloud + upload folder are candidates;
// external image URLs are ignored. Before destroying an asset we re-check the
// remaining posts so an image explicitly reused elsewhere survives.

import {
	type BlogPostImageSource,
	findReferencedImageUrls,
} from '@/server/blog/db';
import {
	blogImagePublicIdFromUrl,
	destroyBlogImage,
} from '@/server/cloudinary';

const CLOUDINARY_URL_IN_TEXT = /https:\/\/res\.cloudinary\.com\/[^\s)"'<>]+/g;

function collectImageUrls(post: BlogPostImageSource): string[] {
	const urls = new Set<string>();
	for (const url of [post.coverImageUrl, post.ogImageUrl]) {
		if (url) urls.add(url);
	}
	for (const match of post.contentMd.matchAll(CLOUDINARY_URL_IN_TEXT)) {
		urls.add(match[0]);
	}
	return [...urls];
}

/**
 * Best-effort deletion of the Cloudinary assets referenced by deleted posts.
 * Failures are logged instead of thrown: the database delete already
 * happened, and one unreachable asset must not turn a successful delete into
 * a user-visible error.
 */
export async function deletePostImages(
	posts: BlogPostImageSource[],
	deletedIds: number[],
): Promise<void> {
	const urls = [...new Set(posts.flatMap(collectImageUrls))];
	if (urls.length === 0) return;

	const referenced = await findReferencedImageUrls(urls, deletedIds);
	const publicIds = new Set<string>();
	for (const url of urls) {
		if (referenced.has(url)) continue;
		const publicId = blogImagePublicIdFromUrl(url);
		if (publicId) publicIds.add(publicId);
	}
	if (publicIds.size === 0) return;

	const idsToDestroy = [...publicIds];
	const results = await Promise.allSettled(
		idsToDestroy.map((publicId) => destroyBlogImage(publicId)),
	);
	results.forEach((result, index) => {
		if (result.status === 'rejected') {
			console.error(
				'[blog] Cloudinary image cleanup failed:',
				idsToDestroy[index],
				result.reason,
			);
		}
	});
}
