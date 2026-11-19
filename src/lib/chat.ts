import { site } from '@/lib/site';

/**
 * Host allowlist for the on-site finder bot. The widget only renders on these
 * hosts and the `answerQuestion` server function rejects requests from
 * anywhere else. Localhost is allowed in dev so the feature can be tested
 * before deployment.
 */
const configuredHost =
	import.meta.env.VITE_CHAT_HOST || new URL(site.url).hostname;
const apexHost = configuredHost.replace(/^www\./, '');

export const chatAllowedHosts = [
	...new Set([
		configuredHost,
		apexHost,
		`www.${apexHost}`,
		...(import.meta.env.DEV ? ['localhost', '127.0.0.1'] : []),
	]),
];

export function isAllowedChatHost(hostname: string): boolean {
	const host = hostname.toLowerCase().replace(/:\d+$/, '');
	return chatAllowedHosts.includes(host);
}

export type ChatLanguage = 'en' | 'bn';

/** Bangla script means a Bangla answer; everything else defaults to English. */
export function detectChatLanguage(text: string): ChatLanguage {
	return /[\u0980-\u09FF]/.test(text) ? 'bn' : 'en';
}
