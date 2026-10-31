import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { buttonVariants } from '@/components/ui/button';

export function NotFound() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Page not found</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				We could not find the page you are looking for. It may have moved, or
				the link that brought you here may be out of date.
			</p>
			<Link to='/' preload='intent' className={cn(buttonVariants(), 'mt-8')}>
				Back to home
			</Link>
		</div>
	);
}
