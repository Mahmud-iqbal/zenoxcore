import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/data/brand';
import { faqs } from '@/data/home';
import { Head } from './sections';

export function Faq() {
	return (
		<section
			className='border-y border-border bg-card/40'
			aria-labelledby='home-faq'
		>
			<div className='grid gap-12 lg:grid-cols-[0.8fr_1.2fr] container mx-auto px-4 py-20 lg:py-28'>
				<div>
					<Head
						id='home-faq'
						title='Questions we hear a lot'
						text='Cannot find your answer? Ask us directly.'
					/>
					<Link
						to={brand.cta.href}
						preload='intent'
						className={cn(
							buttonVariants({ variant: 'outline', size: 'lg' }),
							'mt-8 w-fit',
						)}
					>
						Ask a question
					</Link>
				</div>
				<Accordion className='rounded-2xl border border-border bg-card px-6'>
					{faqs.map((f) => (
						<AccordionItem key={f.q} value={f.q}>
							<AccordionTrigger className='text-base md:text-lg'>
								{f.q}
							</AccordionTrigger>
							<AccordionContent className='text-base text-muted-foreground'>
								{f.a}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}
