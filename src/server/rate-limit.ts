import { BlockList, isIP } from 'node:net';
import { getRequestHeaders, getRequestIP } from '@tanstack/react-start/server';
import { isAllowedChatHost } from '@/lib/chat';
import { site } from '@/lib/site';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_BUCKETS = 10_000;
const SWEEP_INTERVAL_MS = 60 * 1000;
const buckets = new Map<string, { count: number; resetAt: number }>();
let lastSweep = 0;

/** Proxies allowed to append to the forwarded-IP chain. */
export const trustedProxies = (process.env.TRUSTED_PROXIES ?? '')
	.split(',')
	.map((entry) => entry.trim())
	.filter(Boolean);

const proxyAddresses = new BlockList();
for (const entry of trustedProxies) {
	const [address, prefix, ...rest] = entry.split('/');
	if (!address) continue;
	const family = isIP(address);
	if (!family || rest.length > 0) continue;
	const type = family === 4 ? 'ipv4' : 'ipv6';
	if (prefix === undefined) {
		proxyAddresses.addAddress(address, type);
	} else {
		const bits = Number(prefix);
		if (Number.isInteger(bits)) proxyAddresses.addSubnet(address, bits, type);
	}
}

const peerIsTrusted = (ip: string): boolean => {
	const family = isIP(ip);
	if (!family) return false;
	return proxyAddresses.check(ip, family === 4 ? 'ipv4' : 'ipv6');
};

/** Drop expired buckets periodically — never on every call (O(n) per request). */
function sweep(now: number): void {
	for (const [key, bucket] of buckets) {
		if (bucket.resetAt <= now) buckets.delete(key);
	}
	lastSweep = now;
}

/**
 * Per-process, in-memory limiter. Use a shared store for multi-instance limits.
 *
 * The map is capped and uses LRU eviction. Without the cap, anonymous callers
 * could create unlimited *live* buckets (all with a 10-minute TTL) and exhaust
 * process memory — the old "size > 5000" sweep only removed expired entries.
 */
export function rateLimited(key: string, max = 8): boolean {
	const now = Date.now();
	if (now - lastSweep >= SWEEP_INTERVAL_MS) sweep(now);

	let bucket = buckets.get(key);
	if (bucket && bucket.resetAt <= now) {
		buckets.delete(key);
		bucket = undefined;
	}
	if (!bucket) {
		if (buckets.size >= MAX_BUCKETS) {
			const oldest = buckets.keys().next().value;
			if (oldest !== undefined) buckets.delete(oldest);
		}
		bucket = { count: 0, resetAt: now + WINDOW_MS };
	}
	// Touch the bucket so it becomes most-recently-used.
	buckets.delete(key);
	buckets.set(key, bucket);

	if (bucket.count >= max) return true;
	bucket.count += 1;
	return false;
}

/**
 * Resolve the client IP without trusting arbitrary forwarded headers.
 *
 * `getRequestIP()` returns the connection peer (never client-controlled).
 * Only when that peer is a configured trusted proxy do we walk the forwarded
 * chain from the right, skipping trusted hops, and take the first untrusted
 * address. A malformed hop fails closed to the peer address.
 */
export function requestIp(): string {
	const peer = getRequestIP();
	if (!peer || trustedProxies.length === 0 || !peerIsTrusted(peer)) {
		return peer ?? 'unknown';
	}

	const forwarded = getRequestHeaders().get('x-forwarded-for');
	if (!forwarded) return peer;

	const hops = forwarded
		.split(',')
		.map((hop) => hop.trim())
		.filter(Boolean);
	for (let i = hops.length - 1; i >= 0; i--) {
		const hop = hops[i];
		if (!isIP(hop)) return peer;
		if (peerIsTrusted(hop)) continue;
		return hop;
	}
	return peer;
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

/**
 * First-party check for non-chat endpoints (e.g. article view counting).
 * Derived from the canonical site URL, not the chat widget's host allowlist,
 * so views work on any domain the site is actually deployed to.
 */
export function siteOriginAllowed(): boolean {
	const expected = new URL(site.url).origin;
	const headers = getRequestHeaders();
	for (const header of ['origin', 'referer']) {
		const value = headers.get(header);
		if (!value) continue;
		try {
			const url = new URL(value);
			const localDev =
				process.env.NODE_ENV !== 'production' &&
				(url.hostname === 'localhost' || url.hostname === '127.0.0.1');
			if (url.origin !== expected && !localDev) return false;
		} catch {
			return false;
		}
	}
	return true;
}
