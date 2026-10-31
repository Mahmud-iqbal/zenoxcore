import { IconMail } from '@tabler/icons-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
	LEGAL_CONTACT_EMAIL,
	type LegalBlock,
	type LegalDocument,
} from '@/data/legal';
import { cn } from '@/lib/utils';

export function LegalPage({ document }: { document: LegalDocument }) {
	return (
		<div>
			<header className='relative overflow-hidden border-b border-border'>
				<div
					aria-hidden
					className='pointer-events-none absolute inset-0 opacity-50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[28px_28px] mask-[radial-gradient(ellipse_at_top,black,transparent_75%)]'
				/>
				<div
					aria-hidden
					className='pointer-events-none absolute -top-56 left-1/4 h-128 w-4xl rounded-full bg-primary/30 blur-[140px]'
				/>
				<div className='relative container mx-auto px-4 py-16 lg:py-24'>
					<Badge
						variant='outline'
						className='h-8 gap-2 bg-card/60 px-3.5 text-sm backdrop-blur'
					>
						<span className='size-2 rounded-full bg-chart-1' aria-hidden />
						Legal
					</Badge>
					<h1 className='mt-6 max-w-3xl bg-linear-to-b from-foreground to-foreground/55 bg-clip-text text-4xl font-semibold tracking-tight text-balance text-transparent sm:text-5xl lg:text-6xl'>
						{document.title}
					</h1>
					<p className='mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground'>
						{document.description}
					</p>
					<p className='mt-6 text-sm text-muted-foreground'>
						Last updated {document.updated}
					</p>
				</div>
			</header>

			<div className='container mx-auto grid gap-12 px-4 py-16 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16 lg:py-24'>
				<aside className='lg:sticky lg:top-24 lg:self-start'>
					<nav
						aria-label='On this page'
						className='rounded-2xl border border-border bg-card/50 p-5'
					>
						<h2 className='text-sm font-semibold'>On this page</h2>
						<ol className='mt-4 space-y-2.5'>
							{document.sections.map((section, index) => (
								<li key={section.id}>
									<a
										href={`#${section.id}`}
										className='group flex gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
									>
										<span className='tabular-nums text-brand-accent'>
											{String(index + 1).padStart(2, '0')}
										</span>
										<span>{section.title}</span>
									</a>
								</li>
							))}
						</ol>
					</nav>
				</aside>

				<article className='max-w-3xl'>
					<div className='space-y-4'>
						{document.intro.map((text) => (
							<p key={text} className='leading-relaxed text-muted-foreground'>
								{text}
							</p>
						))}
					</div>

					<div className='mt-12 space-y-10'>
						{document.sections.map((section) => (
							<section
								key={section.id}
								id={section.id}
								aria-labelledby={`${section.id}-heading`}
								className='scroll-mt-24 border-t border-border pt-10'
							>
								<h2
									id={`${section.id}-heading`}
									className='text-2xl font-semibold tracking-tight'
								>
									{section.title}
								</h2>
								<div className='mt-4 space-y-4'>
									{section.blocks.map((block) => (
										<Block
											key={
												block.type === 'paragraph'
													? block.text
													: block.items.join('|')
											}
											block={block}
										/>
									))}
								</div>
							</section>
						))}
					</div>

					<div className='mt-14 rounded-3xl border border-primary/30 bg-linear-to-br from-primary/20 via-card to-card p-6 md:p-8'>
						<h2 className='text-2xl font-semibold tracking-tight'>
							{document.contactTitle}
						</h2>
						<p className='mt-2 max-w-xl leading-relaxed text-muted-foreground'>
							{document.contactText}
						</p>
						<a
							href={`mailto:${LEGAL_CONTACT_EMAIL}`}
							className={cn(
								buttonVariants({ variant: 'outline', size: 'lg' }),
								'mt-6',
							)}
						>
							<IconMail className='size-4' aria-hidden />
							{LEGAL_CONTACT_EMAIL}
						</a>
					</div>
				</article>
			</div>
		</div>
	);
}

function Block({ block }: { block: LegalBlock }) {
	if (block.type === 'paragraph') {
		return (
			<p className='leading-relaxed text-muted-foreground'>{block.text}</p>
		);
	}

	return (
		<ul className='list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-brand-accent'>
			{block.items.map((item) => (
				<li key={item}>{item}</li>
			))}
		</ul>
	);
}
