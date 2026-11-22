import {
	IconAlertTriangle,
	IconArrowRight,
	IconCheck,
	IconFileText,
	IconMail,
} from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import type { LegalBlock, LegalDocument, LegalSection } from '@/data/legal';
import { LEGAL_CONTACT_EMAIL } from '@/data/legal';

function Block({ block }: { block: LegalBlock }) {
	if (block.type === 'paragraph') {
		return <p className='leading-[1.85] text-foreground'>{block.text}</p>;
	}

	return (
		<ul className='space-y-3'>
			{block.items.map((item) => (
				<li key={item} className='flex gap-3 leading-[1.85] text-foreground'>
					<span className='mt-2.5 size-1.5 shrink-0 rounded-full bg-primary' />
					{item}
				</li>
			))}
		</ul>
	);
}

function Section({ section, index }: { section: LegalSection; index: number }) {
	return (
		<section
			id={section.id}
			className='scroll-mt-24 border-b border-border pb-12 last:border-0 last:pb-0'
		>
			<div className='flex items-start gap-4'>
				<span className='mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs text-primary'>
					{String(index + 1).padStart(2, '0')}
				</span>
				<div className='flex-1'>
					<h2 className='font-heading text-xl font-semibold text-foreground sm:text-2xl'>
						{section.title}
					</h2>
					<div className='mt-4 space-y-4'>
						{section.blocks.map((block) => (
							<Block
								key={block.type === 'paragraph' ? block.text : block.items[0]}
								block={block}
							/>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}

function TableOfContents({ sections }: { sections: LegalSection[] }) {
	return (
		<nav aria-label='On this page' className='hidden h-full lg:block'>
			<div className='sticky top-24 rounded-2xl border border-border bg-card p-6'>
				<p className='text-xs font-semibold uppercase tracking-[0.16em] text-foreground'>
					On this page
				</p>
				<ul className='mt-5 space-y-1'>
					{sections.map((section) => (
						<li key={section.id}>
							<a
								href={`#${section.id}`}
								className='block rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
							>
								{section.title}
							</a>
						</li>
					))}
				</ul>
			</div>
		</nav>
	);
}

function ContactCard({ document }: { document: LegalDocument }) {
	return (
		<section className='section-light border-t border-border bg-background py-16 lg:py-20'>
			<div className='container mx-auto px-4'>
				<div className='flex flex-col gap-6 rounded-2xl border border-border bg-card p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10'>
					<div>
						<h2 className='font-heading text-xl font-semibold text-foreground sm:text-2xl'>
							{document.contactTitle}
						</h2>
						<p className='mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground'>
							{document.contactText}
						</p>
					</div>
					<a
						href={`mailto:${LEGAL_CONTACT_EMAIL}`}
						className={buttonVariants({ size: 'lg', className: 'shrink-0' })}
					>
						<IconMail className='size-4' />
						{LEGAL_CONTACT_EMAIL}
					</a>
				</div>
			</div>
		</section>
	);
}

export function LegalPage({ document }: { document: LegalDocument }) {
	return (
		<>
			{/* Header */}
			<section className='relative overflow-hidden border-b border-border bg-background'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] opacity-50 mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-40 left-1/4 size-120 rounded-full bg-primary/20 blur-[130px]'
				/>
				<div className='container relative mx-auto py-16 lg:py-24'>
					<Badge
						variant='outline'
						className='gap-2 bg-card/60 px-3 py-1 backdrop-blur'
					>
						<IconFileText className='size-3.5 text-chart-1' aria-hidden />
						Legal
					</Badge>
					<h1 className='mt-6 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl'>
						{document.title}
					</h1>
					<p className='mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
						{document.description}
					</p>
					<div className='mt-7 flex flex-wrap items-center gap-4'>
						<span className='inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground'>
							<IconCheck className='size-3.5 text-primary' aria-hidden />
							Last updated {document.updated}
						</span>
						<a
							href='#documents'
							className='inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline'
						>
							Read the document <IconArrowRight className='size-4' />
						</a>
					</div>
				</div>
			</section>

			{document.draft ? (
				<div className='border-b border-amber-500/30 bg-amber-500/10'>
					<div className='container mx-auto px-4 py-4'>
						<p className='flex items-start gap-3 text-sm leading-relaxed text-amber-200'>
							<IconAlertTriangle
								className='mt-0.5 size-4 shrink-0'
								aria-hidden
							/>
							<span>
								<strong>Draft — for legal review.</strong> This document is
								placeholder text and is not legal advice. Do not rely on it
								until it has been reviewed and replaced with final wording.
							</span>
						</p>
					</div>
				</div>
			) : null}

			{/* Document body */}
			<section className='bg-background py-16 lg:py-24'>
				<div className='container mx-auto grid gap-12 px-4 lg:grid-cols-[1fr_260px] lg:gap-16'>
					<article id='documents' className='scroll-mt-24'>
						<div className='space-y-6'>
							{document.intro.map((paragraph) => (
								<p
									key={paragraph}
									className='text-base leading-[1.85] text-foreground'
								>
									{paragraph}
								</p>
							))}
						</div>

						<div className='mt-14 space-y-12'>
							{document.sections.map((section, index) => (
								<Section key={section.id} section={section} index={index} />
							))}
						</div>
					</article>

					<aside>
						<TableOfContents sections={document.sections} />
					</aside>
				</div>
			</section>

			<ContactCard document={document} />
		</>
	);
}
