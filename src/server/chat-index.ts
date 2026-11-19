/**
 * Tiny, dependency-free invalidation token shared by the dashboard publish
 * actions and the finder's index cache. Kept separate so importing it never
 * pulls Prisma into a client bundle.
 */
let version = 0;

export function invalidateChatIndex(): void {
	version += 1;
}

export function getIndexVersion(): number {
	return version;
}
