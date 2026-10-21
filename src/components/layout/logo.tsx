import { Link } from '@tanstack/react-router';

export function Logo() {
	return (
		<Link
			to='/'
			className='flex shrink-0 items-center text-2xl font-bold tracking-tight'
			aria-label='ZenoxCore home'
		>
			Zenox<span className='text-brand-accent'>Core</span>
		</Link>
	);
}
