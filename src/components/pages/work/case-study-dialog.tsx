import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { brand } from '@/data/brand';
import type { WorkProjectContent } from '@/lib/work';
import { Thumb } from './thumb';

export function CaseStudyDialog({
	project,
	onClose,
}: {
	project: WorkProjectContent | null;
	onClose: () => void;
}) {
	return (
		<Dialog open={project !== null} onOpenChange={(o) => !o && onClose()}>
			<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-3xl'>
				{project && (
					<>
						<DialogHeader>
							<Badge variant='secondary' className='w-fit'>
								{project.category}
							</Badge>
							<DialogTitle className='text-2xl md:text-3xl'>
								{project.title}
							</DialogTitle>
							<DialogDescription className='text-base'>
								{project.summary}
							</DialogDescription>
						</DialogHeader>
						<Thumb p={project} className='aspect-16/8' />
						<div className='grid gap-6 md:grid-cols-3'>
							{[
								['Challenge', project.challenge],
								['Solution', project.solution],
								['Result', project.result],
							].map(([h, t]) => (
								<div key={h}>
									<h3 className='text-sm font-medium text-brand-accent'>{h}</h3>
									<p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
										{t}
									</p>
								</div>
							))}
						</div>
						<div className='flex flex-wrap gap-1.5'>
							{project.tags.map((t) => (
								<Badge key={t} variant='outline'>
									{t}
								</Badge>
							))}
						</div>
						<div className='flex flex-wrap gap-3 border-t border-border pt-5'>
							<Link
								to={brand.cta.href}
								preload='intent'
								className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
							>
								Start a similar project
							</Link>
							<Link
								to='/services/$slug'
								params={{ slug: project.serviceSlug }}
								preload='intent'
								className={cn(
									buttonVariants({ variant: 'outline', size: 'lg' }),
									'w-fit',
								)}
							>
								About {project.category}
							</Link>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
