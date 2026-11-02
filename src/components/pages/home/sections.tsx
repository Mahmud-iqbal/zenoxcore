import type { ReactNode } from 'react';

export function Head({
	id,
	title,
	text,
}: {
	id: string;
	title: ReactNode;
	text?: ReactNode;
}) {
	return (
		<div className='max-w-2xl'>
			<h2
				id={id}
				className='text-4xl font-semibold tracking-tight text-balance sm:text-5xl'
			>
				{title}
			</h2>
			{text && <p className='mt-4 text-lg text-muted-foreground'>{text}</p>}
		</div>
	);
}
