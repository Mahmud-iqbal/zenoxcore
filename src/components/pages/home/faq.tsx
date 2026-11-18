import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { homeFaqs } from '@/data/faq';
import { SectionHeading } from './section-heading';

export function Faq() {
	return (
		<section
			id='faq'
			className='section-light border-b border-border bg-background py-20 lg:py-24'
		>
			<div className='container mx-auto px-4'>
				<SectionHeading
					align='center'
					eyebrow='Good questions'
					title='Things people ask us.'
					description='Still wondering about something? Just ask — we reply to every enquiry.'
				/>

				<Accordion
					data-reveal
					className='mt-12 rounded-2xl border border-border bg-card px-6 shadow-sm sm:px-8'
				>
					{homeFaqs.map((faq) => (
						<AccordionItem key={faq.q} value={faq.q}>
							<AccordionTrigger className='text-left text-base font-medium text-foreground'>
								{faq.q}
							</AccordionTrigger>
							<AccordionContent className='max-w-3xl leading-relaxed text-muted-foreground'>
								{faq.a}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}
