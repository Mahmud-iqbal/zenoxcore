import type { FileRouteTypes } from '@tanstack/react-router';

export const brand = {
	tagline:
		'Strategy, design and engineering for brands serious about their digital presence.',
	cta: {
		label: 'Start a project',
		href: '/contact',
	} satisfies { label: string; href: FileRouteTypes['to'] },
	/** TODO: confirm these are commitments ZenoxCore actually honours. */
	valueProps: [
		'Fixed scope and price, agreed up front',
		'A working demo every week, not a status email',
		'You own the code, the accounts and the domain',
	],
};
