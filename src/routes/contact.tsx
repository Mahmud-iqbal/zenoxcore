import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/contact')({ component: Contact });

function Contact() {
	return (
		<div className='container mx-auto px-4 py-12'>
			<h1 className='text-4xl font-bold'>Contact Us</h1>
			<p className='mt-4 text-lg text-muted-foreground'>
				Get in touch with us.
			</p>
		</div>
	);
}
