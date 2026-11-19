import { getRequestHeaders, getRequestIP } from '@tanstack/react-start/server';
import { isAllowedChatHost } from '@/lib/chat';

const WINDOW_MS = 10 * 60 * 1000;
const buckets = new Map<string, { count: number; resetAt: number }>();

/** Per-process, in-memory limiter. Use a shared store for multi-instance limits. */
export function rateLimited(key: string, max = 8): boolean {
	const now = Date.now();
	const bucket = buckets.get(key);
	if (!bucket || bucket.resetAt <= now) {
		buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
		if (buckets.size > 5000) {
			for (const [id, value] of buckets) {
				if (value.resetAt <= now) buckets.delete(id);
			}
		}
		return false;
	}
	if (bucket.count >= max) return true;
	bucket.count += 1;
	return false;
}

export function requestIp(): string {
	return getRequestIP({ xForwardedFor: true }) ?? 'unknown';
}

/**
 * Reject when a supplied Origin/Referer is off-site. A missing header is
 * allowed for non-browser clients; the limiter still applies to those.
 */
export function originAllowed(): boolean {
	const headers = getRequestHeaders();
	for (const header of ['origin', 'referer']) {
		const value = headers.get(header);
		if (!value) continue;
		try {
			if (!isAllowedChatHost(new URL(value).hostname)) return false;
		} catch {
			return false;
		}
	}
	return true;
}
