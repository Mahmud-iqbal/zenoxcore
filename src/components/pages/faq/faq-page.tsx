import { IconMail, IconSearch } from '@tabler/icons-react';
import { useState } from 'react';
import { CtaBand } from '@/components/pages/services/cta-band';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { type FaqItem, faqCategories } from '@/data/faq';
import { site } from '@/lib/site';

const total = faqCategories.reduce(
	(count, category) => count + category.questions.length,
	0,
);

function FaqList({ questions }: { questions: FaqItem[] }) {
	return (
		<Accordion className='rounded-2xl border border-border bg-card px-6 shadow-sm sm:px-8'>
			{questions.map((item) => (
				<AccordionItem key={item.q} value={item.q}>
					<AccordionTrigger className='text-left text-base font-medium text-foreground'>
						{item.q}
					</AccordionTrigger>
					<AccordionContent className='leading-[1.85] text-foreground'>
						{item.a}
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	);
}

export function FaqPage() {
	const [query, setQuery] = useState('');
	const [active, setActive] = useState(faqCategories[0]?.id ?? '');

	const normalized = query.trim().toLowerCase();
	const filtered = faqCategories
		.map((category) => ({
			...category,
			questions: category.questions.filter(
				(item) =>
					item.q.toLowerCase().includes(normalized) ||
					item.a.toLowerCase().includes(normalized),
			),
		}))
		.filter((category) => category.questions.length > 0);

	const matchCount = filtered.reduce(
		(count, category) => count + category.questions.length,
		0,
	);

	return (
		<>
			{/* Header */}
			<section className='relative overflow-hidden border-b border-border bg-background'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-40 left-1/4 size-[30rem] rounded-full bg-primary/20 blur-[130px]'
				/>
				<div data-reveal className='container relative mx-auto py-16 lg:py-24'>
					<Badge
						variant='outline'
						className='gap-2 bg-card/60 px-3 py-1 backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						Help centre
					</Badge>
					<h1 className='mt-6 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl'>
						Questions, answered{' '}
						<span className='bg-linear-to-r from-brand-accent via-primary to-chart-1 bg-clip-text text-transparent'>
							honestly.
						</span>
					</h1>
					<p className='mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
						Everything you might want to know before working with us — from how
						we scope a project to what you own at the end. Can't find it? Just
						ask.
					</p>

					{/* Search */}
					<div className='mt-9 max-w-xl'>
						<div className='relative'>
							<IconSearch
								className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground'
								aria-hidden
							/>
							<Input
								type='search'
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder='Search the answers...'
								aria-label='Search frequently asked questions'
								className='h-12 bg-card pl-10'
							/>
						</div>
						<p className='mt-3 text-xs text-muted-foreground'>
							{normalized
								? `${matchCount} ${matchCount === 1 ? 'answer' : 'answers'} found`
								: `${total} questions across ${faqCategories.length} topics`}
						</p>
					</div>
				</div>
			</section>

			{/* Main content */}
			<section className='bg-background py-16 lg:py-24'>
				<div data-reveal className='container mx-auto px-4'>
					{normalized ? (
						filtered.length ? (
							<div className='mx-auto grid max-w-4xl gap-10 lg:grid-cols-[220px_1fr] lg:items-start lg:gap-14'>
								<nav aria-label='Search results' className='hidden lg:block'>
									<div className='sticky top-24 space-y-1'>
										<p className='mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
											Results in
										</p>
										{filtered.map((category) => (
											<a
												key={category.id}
												href={`#${category.id}`}
												className='block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground'
											>
												{category.title}
												<span className='ml-2 text-xs text-muted-foreground/60'>
													{category.questions.length}
												</span>
											</a>
										))}
									</div>
								</nav>
								<div className='space-y-14'>
									{filtered.map((category) => (
										<div
											key={category.id}
											id={category.id}
											className='scroll-mt-24'
										>
											<h2 className='font-heading text-xl font-semibold text-foreground'>
												{category.title}
											</h2>
											<div className='mt-5'>
												<FaqList questions={category.questions} />
											</div>
										</div>
									))}
								</div>
							</div>
						) : (
							<div className='mx-auto max-w-xl py-16 text-center'>
								<div className='mx-auto flex size-12 items-center justify-center rounded-full bg-muted'>
									<IconSearch
										className='size-5 text-muted-foreground'
										aria-hidden
									/>
								</div>
								<h2 className='mt-5 font-heading text-xl font-semibold text-foreground'>
									No matches for “{query}”
								</h2>
								<p className='mt-2 text-sm text-muted-foreground'>
									Try a different phrase, or get in touch and we'll answer you
									directly.
								</p>
								<a
									href={`mailto:${site.email}`}
									className={`${buttonVariants({ variant: 'outline' })} mt-6`}
								>
									Ask us directly
								</a>
							</div>
						)
					) : (
						<div className='grid gap-10 lg:grid-cols-[220px_1fr] lg:items-start lg:gap-14'>
							{/* Category nav */}
							<nav aria-label='FAQ topics'>
								<div className='sticky top-24 space-y-1'>
									<p className='mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
										Topics
									</p>
									{faqCategories.map((category) => (
										<a
											key={category.id}
											href={`#${category.id}`}
											onClick={() => setActive(category.id)}
											className={`block rounded-md px-3 py-2 text-sm transition-colors ${
												active === category.id
													? 'bg-primary/10 font-medium text-primary'
													: 'text-muted-foreground hover:bg-muted hover:text-foreground'
											}`}
										>
											{category.title}
										</a>
									))}
								</div>
							</nav>

							{/* All categories as cards */}
							<div className='space-y-12'>
								{faqCategories.map((category, index) => (
									<div
										key={category.id}
										id={category.id}
										className='scroll-mt-24'
									>
										<div className='flex items-start gap-4'>
											<span className='mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs text-primary'>
												{String(index + 1).padStart(2, '0')}
											</span>
											<div>
												<CardTitle className='font-heading text-xl font-semibold text-foreground sm:text-2xl'>
													{category.title}
												</CardTitle>
												<p className='mt-1.5 text-sm text-muted-foreground'>
													{category.description}
												</p>
											</div>
										</div>
										<div className='mt-6'>
											<FaqList questions={category.questions} />
										</div>
									</div>
								))}
							</div>
						</div>
					)}
				</div>
			</section>

			{/* Contact card */}
			<section className='section-light border-t border-border bg-background py-16 lg:py-20'>
				<div data-reveal className='container mx-auto px-4'>
					<Card className='flex flex-col gap-6 border-border p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10'>
						<CardContent className='flex flex-col gap-2 p-0'>
							<h2 className='font-heading text-xl font-semibold text-foreground sm:text-2xl'>
								Still have a question?
							</h2>
							<p className='max-w-lg text-sm leading-relaxed text-muted-foreground'>
								We reply to every enquiry, usually within a working day. No
								forms to fill in, no sales script.
							</p>
						</CardContent>
						<a
							href={`mailto:${site.email}`}
							className={buttonVariants({ size: 'lg', className: 'shrink-0' })}
						>
							<IconMail className='size-4' />
							{site.email}
						</a>
					</Card>
				</div>
			</section>

			<CtaBand />
		</>
	);
}
