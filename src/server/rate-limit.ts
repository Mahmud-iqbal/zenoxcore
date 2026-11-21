import { BlockList, isIP } from 'node:net';
import { getRequestHeaders, getRequestIP } from '@tanstack/react-start/server';
import { isAllowedChatHost } from '@/lib/chat';

const WINDOW_MS = 10 * 60 * 1000;
const buckets = new Map<string, { count: number; resetAt: number }>();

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
