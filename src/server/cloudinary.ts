// src/server/cloudinary.ts
// Server-only Cloudinary integration for blog images.
//
// Uploads are signed with the account API secret and proxied through server
// functions, so credentials never reach the browser. Assets live under
// CLOUDINARY_FOLDER; that prefix is how post deletion recognises images this
// app owns and leaves external/third-party image URLs alone.
import { createHash, randomUUID } from 'node:crypto';
import type { UploadedBlogImage } from '@/lib/blog';

const CLOUDINARY_FOLDER = 'zenox-core/blog';
const CLOUDINARY_WORK_FOLDER = 'zenox-core/work';

export const MAX_BLOG_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_BYTES = MAX_BLOG_IMAGE_BYTES;

export const BLOG_IMAGE_MIME_TYPES = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'image/gif',
	'image/avif',
] as const;
export const IMAGE_MIME_TYPES = BLOG_IMAGE_MIME_TYPES;

export function readImageFile(data: FormData): File {
	const file = data.get('file');
	if (!(file instanceof File)) {
		throw new Error('Choose an image to upload.');
	}
	if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
		throw new Error(
			'Unsupported image type. Use JPEG, PNG, WebP, GIF or AVIF.',
		);
	}
	if (file.size === 0) {
		throw new Error('The selected image is empty.');
	}
	if (file.size > MAX_IMAGE_BYTES) {
		throw new Error('Image must be 10 MB or smaller.');
	}
	return file;
}

type CloudinaryConfig = {
	cloudName: string;
	apiKey: string;
	apiSecret: string;
};

function readConfig(): CloudinaryConfig {
	const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
	const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
	const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

	if (!cloudName || !apiKey || !apiSecret) {
		throw new Error(
			'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
		);
	}

	return { cloudName, apiKey, apiSecret };
}

/** Cloudinary request signatures: sorted params + API secret, SHA-1 hex. */
function sign(params: Record<string, string>, apiSecret: string): string {
	const payload = Object.keys(params)
		.sort()
		.map((key) => `${key}=${params[key]}`)
		.join('&');
	return createHash('sha1')
		.update(payload + apiSecret)
		.digest('hex');
}

function endpoint(cloudName: string, action: 'upload' | 'destroy'): string {
	return `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/${action}`;
}

async function uploadImageToCloudinary(
	file: File,
	folder: string,
): Promise<UploadedBlogImage> {
	const config = readConfig();
	const timestamp = String(Math.floor(Date.now() / 1000));
	const params = {
		folder,
		public_id: randomUUID(),
		timestamp,
	};

	const body = new FormData();
	body.set('file', file);
	body.set('api_key', config.apiKey);
	for (const [key, value] of Object.entries(params)) body.set(key, value);
	body.set('signature', sign(params, config.apiSecret));

	const response = await fetch(endpoint(config.cloudName, 'upload'), {
		method: 'POST',
		body,
	});
	if (!response.ok) {
		const detail = (await response.text()).slice(0, 500);
		throw new Error(`Cloudinary upload failed (${response.status}): ${detail}`);
	}

	const payload = (await response.json()) as {
		secure_url?: unknown;
		public_id?: unknown;
		width?: unknown;
		height?: unknown;
	};
	if (
		typeof payload.secure_url !== 'string' ||
		typeof payload.public_id !== 'string'
	) {
		throw new Error('Cloudinary upload response was missing the image URL.');
	}

	return {
		url: payload.secure_url,
		publicId: payload.public_id,
		width: typeof payload.width === 'number' ? payload.width : null,
		height: typeof payload.height === 'number' ? payload.height : null,
	};
}

export async function uploadBlogImage(file: File): Promise<UploadedBlogImage> {
	return uploadImageToCloudinary(file, CLOUDINARY_FOLDER);
}

export async function uploadWorkImage(file: File): Promise<UploadedBlogImage> {
	return uploadImageToCloudinary(file, CLOUDINARY_WORK_FOLDER);
}

/**
 * Delete an uploaded blog asset. Returns false when Cloudinary reports that
 * the asset no longer exists, so cleanup stays idempotent.
 */
export async function destroyBlogImage(publicId: string): Promise<boolean> {
	const config = readConfig();
	const timestamp = String(Math.floor(Date.now() / 1000));
	const params = {
		invalidate: 'true',
		public_id: publicId,
		timestamp,
	};

	const body = new FormData();
	body.set('api_key', config.apiKey);
	for (const [key, value] of Object.entries(params)) body.set(key, value);
	body.set('signature', sign(params, config.apiSecret));

	const response = await fetch(endpoint(config.cloudName, 'destroy'), {
		method: 'POST',
		body,
	});
	if (!response.ok) {
		const detail = (await response.text()).slice(0, 500);
		throw new Error(`Cloudinary delete failed (${response.status}): ${detail}`);
	}

	const payload = (await response.json()) as { result?: unknown };
	return payload.result === 'ok';
}

/**
 * Recover the public id for an image this app uploaded. Only URLs from our
 * Cloudinary cloud and CLOUDINARY_FOLDER qualify, so external images pasted
 * into a post are never deleted.
 */
export function blogImagePublicIdFromUrl(
	url: string | null | undefined,
): string | null {
	if (!url) return null;

	const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
	if (!cloudName) return null;

	const match = url.match(
		/^https?:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(.+)$/,
	);
	if (!match || match[1] !== cloudName) return null;

	const path = (match[2] ?? '').split(/[?#]/, 1)[0];
	if (!path) return null;

	// Delivery URLs may include a version and/or transformations before the
	// public id: /image/upload/v123/zenox-core/blog/<uuid>.png
	const versioned = path.match(/(?:^|\/)v\d+\/(.+)$/);
	const publicIdWithFormat = versioned?.[1] ?? path;
	if (!publicIdWithFormat.startsWith(`${CLOUDINARY_FOLDER}/`)) return null;

	const publicId = publicIdWithFormat.replace(/\.[a-z0-9]+$/i, '');
	return publicId || null;
}

/**
 * Recover the public id for a portfolio project image this app uploaded.
 * Only URLs from our Cloudinary cloud and CLOUDINARY_WORK_FOLDER qualify.
 */
export function workImagePublicIdFromUrl(
	url: string | null | undefined,
): string | null {
	if (!url) return null;

	const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
	if (!cloudName) return null;

	const match = url.match(
		/^https?:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(.+)$/,
	);
	if (!match || match[1] !== cloudName) return null;

	const path = (match[2] ?? '').split(/[?#]/, 1)[0];
	if (!path) return null;

	const versioned = path.match(/(?:^|\/)v\d+\/(.+)$/);
	const publicIdWithFormat = versioned?.[1] ?? path;
	if (!publicIdWithFormat.startsWith(`${CLOUDINARY_WORK_FOLDER}/`)) return null;

	const publicId = publicIdWithFormat.replace(/\.[a-z0-9]+$/i, '');
	return publicId || null;
}
