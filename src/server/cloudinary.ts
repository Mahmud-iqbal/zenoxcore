import { createHash, randomUUID } from 'node:crypto';
import { createServerFn } from '@tanstack/react-start';
import { requireSession } from '@/server/session';

export type CoverUploadSignature = {
	cloudName: string;
	apiKey: string;
	timestamp: number;
	publicId: string;
	folder: string;
	/** Every signed parameter; the client must send these verbatim. */
	fields: Record<string, string | number>;
	signature: string;
	uploadUrl: string;
};

const FOLDER = 'zenoxcore/blog';
const ALLOWED_FORMATS = 'jpg,jpeg,png,webp,gif';

function getConfig() {
	const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
	const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
	const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
	if (!cloudName || !apiKey || !apiSecret) {
		throw new Error(
			'Image upload is not configured. Add the Cloudinary environment variables.',
		);
	}
	return { cloudName, apiKey, apiSecret };
}

function sign(params: Record<string, string | number>, secret: string) {
	const toSign = Object.keys(params)
		.sort()
		.map((key) => `${key}=${params[key]}`)
		.join('&');
	return createHash('sha1').update(`${toSign}${secret}`).digest('hex');
}

/** Signed upload parameters for a post cover image, generated server-side. */
export const getCoverUploadSignature = createServerFn({
	method: 'POST',
}).handler(async (): Promise<CoverUploadSignature> => {
	await requireSession();
	const { cloudName, apiKey, apiSecret } = getConfig();
	const timestamp = Math.floor(Date.now() / 1000);
	const publicId = randomUUID();
	// Pin resource type, allowed formats and overwrite in the signature. With
	// only folder/public_id/timestamp signed, a client could add unsigned
	// params and upload SVG/HTML or overwrite an existing asset.
	const params = {
		folder: FOLDER,
		public_id: publicId,
		timestamp,
		allowed_formats: ALLOWED_FORMATS,
		resource_type: 'image',
		overwrite: 'false',
	};

	return {
		cloudName,
		apiKey,
		timestamp,
		publicId,
		folder: FOLDER,
		fields: params,
		signature: sign(params, apiSecret),
		uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
	};
});
