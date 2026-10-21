import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({ component: About });

function About() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>About Us</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				We are ZenoxCore, a digital agency.
			</p>
		</div>
	);
}
