import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@/generated/prisma/client';

const adapter = new PrismaNeon({
	// biome-ignore lint/style/noNonNullAssertion: this is fine
	connectionString: process.env.DATABASE_URL!,
});

declare global {
	var __prisma: PrismaClient | undefined;
}

export const db = globalThis.__prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
	globalThis.__prisma = db;
}
