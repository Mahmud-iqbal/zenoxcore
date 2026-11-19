import 'dotenv/config';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { db } from '../src/server/db';

const email = process.env.ADMIN_EMAIL?.toLowerCase();
const previousEmail = process.env.ADMIN_EMAIL_PREVIOUS?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME ?? 'Admin';

if (!email || !password) {
	throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set');
}

const total = await db.user.count();
let user = await db.user.findUnique({ where: { email } });

// Email change: set ADMIN_EMAIL_PREVIOUS to the old address for one run.
const previous =
	!user && previousEmail
		? await db.user.findUnique({ where: { email: previousEmail } })
		: null;

if (total > 1 || (total === 1 && !user && !previous)) {
	throw new Error(
		`Found ${total} users — expected at most one matching admin. Clean up the database before seeding.`,
	);
}

let renamed = false;
if (!user && previous) {
	await db.user.update({ where: { id: previous.id }, data: { email } });
	user = { ...previous, email };
	renamed = true;
	console.log(`Renamed ${previousEmail} -> ${email}`);
}

if (!user) {
	const id = crypto.randomUUID();
	const now = new Date();
	await db.user.create({
		data: {
			id,
			email,
			name,
			emailVerified: true,
			createdAt: now,
			updatedAt: now,
			accounts: {
				create: {
					id: crypto.randomUUID(),
					accountId: id,
					providerId: 'credential',
					password: await hashPassword(password),
					createdAt: now,
					updatedAt: now,
				},
			},
		},
	});
	console.log(`Created admin ${email}`);
} else {
	const account = await db.account.findFirst({
		where: { userId: user.id, providerId: 'credential' },
	});

	const passwordMatches = account?.password
		? await verifyPassword({ hash: account.password, password })
		: false;
	const nameChanged = user.name !== name;
	const passwordChanged = !passwordMatches;

	if (!account) {
		const now = new Date();
		await db.account.create({
			data: {
				id: crypto.randomUUID(),
				accountId: user.id,
				providerId: 'credential',
				password: await hashPassword(password),
				createdAt: now,
				updatedAt: now,
				userId: user.id,
			},
		});
		console.log('Created missing credential account');
	} else if (passwordChanged) {
		await db.account.updateMany({
			where: { userId: user.id, providerId: 'credential' },
			data: { password: await hashPassword(password) },
		});
		console.log('Updated password hash');
	}

	if (nameChanged) {
		await db.user.update({ where: { id: user.id }, data: { name } });
		console.log('Updated display name');
	}

	if (renamed || passwordChanged || !account) {
		await db.session.deleteMany({ where: { userId: user.id } });
		console.log('Revoked existing sessions');
	} else {
		console.log(`Admin ${email} unchanged — nothing to do`);
	}
}

await db.$disconnect();
