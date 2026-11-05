import { Link } from '@tanstack/react-router';

export function Logo() {
	return (
		<Link
			to='/'
			className='flex shrink-0 items-center gap-2 text-2xl font-bold tracking-tight'
			aria-label='ZenoxCore home'
		>
			<img src='/logo.png' alt='' width={32} height={32} className='size-8' />
			Zenox<span className='text-brand-accent'>Core</span>
		</Link>
	);
}
