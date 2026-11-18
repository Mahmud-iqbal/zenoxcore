import { useEffect, useState } from 'react';

export function ReadingProgress() {
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		const update = () => {
			const scrollable =
				document.documentElement.scrollHeight - window.innerHeight;
			setProgress(
				scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0,
			);
		};
		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
		};
	}, []);

	return (
		<div
			className='fixed inset-x-0 top-0 z-[60] h-0.5 bg-primary transition-[width] duration-100'
			style={{ width: `${progress}%` }}
			role='progressbar'
			aria-label='Reading progress'
			aria-valuenow={Math.round(progress)}
			aria-valuemin={0}
			aria-valuemax={100}
		/>
	);
}
