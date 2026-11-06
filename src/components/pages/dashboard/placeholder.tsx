import { IconTools } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';

type DashboardPlaceholderProps = {
	title: string;
	description: string;
};

/**
 * Temporary page for dashboard sections whose real functionality has not
 * been built yet. Shows up in place of the future admin screen.
 */
export function DashboardPlaceholder({
	title,
	description,
}: DashboardPlaceholderProps) {
	return (
		<div className='flex flex-1 flex-col p-4 pt-0'>
			<div className='flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed bg-muted/25 px-6 py-16 text-center'>
				<div className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
					<IconTools className='size-6' />
				</div>
				<h1 className='mt-4 font-heading text-2xl font-semibold'>{title}</h1>
				<p className='mt-2 max-w-md text-sm leading-relaxed text-muted-foreground'>
					{description}
				</p>
				<Badge variant='secondary' className='mt-6'>
					Coming soon
				</Badge>
			</div>
		</div>
	);
}
