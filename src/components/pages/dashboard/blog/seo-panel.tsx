// Right-hand SEO & AIO panel of the post editor: search-snippet fields,
// keyword targeting, AI-extraction fields (takeaways + FAQ), service
// cross-links, per-post index overrides, tags and a live checklist.
import { IconCheck, IconPlus, IconTrash, IconX } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { SeoCheck } from '@/lib/blog';
import type { ServiceCategoryRecord } from '@/lib/services';
import { cn } from '@/lib/utils';
import { type PostFormState, uid } from './types';

const LEVEL_STYLE: Record<SeoCheck['level'], string> = {
	good: 'text-emerald-600 dark:text-emerald-400',
	warn: 'text-amber-600 dark:text-amber-400',
	bad: 'text-destructive',
};

type Props = {
	value: PostFormState;
	onChange: (patch: Partial<PostFormState>) => void;
	checks: SeoCheck[];
	serviceCategories: ServiceCategoryRecord[];
};

export function SeoPanel({
	value,
	onChange,
	checks,
	serviceCategories,
}: Props) {
	const [keywordInput, setKeywordInput] = useState('');
	const [tagInput, setTagInput] = useState('');
	const [takeawayInput, setTakeawayInput] = useState('');
	const [faqDraft, setFaqDraft] = useState({ q: '', a: '' });

	function addKeyword() {
		const keyword = keywordInput.trim();
		if (!keyword) return;
		if (!value.seoKeywords.includes(keyword)) {
			onChange({ seoKeywords: [...value.seoKeywords, keyword] });
		}
		setKeywordInput('');
	}

	function addTag() {
		const tag = tagInput.trim();
		if (!tag) return;
		if (!value.tags.includes(tag)) {
			onChange({ tags: [...value.tags, tag] });
		}
		setTagInput('');
	}

	function addTakeaway() {
		const text = takeawayInput.trim();
		if (!text) return;
		onChange({
			keyTakeaways: [...value.keyTakeaways, { id: uid(), text }],
		});
		setTakeawayInput('');
	}

	function addFaq() {
		if (!faqDraft.q.trim() || !faqDraft.a.trim()) return;
		onChange({
			faq: [
				...value.faq,
				{
					id: uid(),
					q: faqDraft.q.trim(),
					a: faqDraft.a.trim(),
				},
			],
		});
		setFaqDraft({ q: '', a: '' });
	}

	const titleLen = (value.metaTitle || value.title || '').length;
	const descLen = (value.metaDescription || value.excerpt || '').length;

	return (
		<div className='space-y-6'>
			<section className='rounded-lg border border-border bg-muted/30 p-4'>
				<h3 className='font-heading text-sm font-semibold'>
					Optimization checklist
				</h3>
				<ul className='mt-3 space-y-1.5'>
					{checks.map((check) => (
						<li
							key={check.label}
							className={cn(
								'flex items-start gap-2 text-xs',
								LEVEL_STYLE[check.level],
							)}
						>
							{check.level === 'good' ? (
								<IconCheck className='mt-0.5 size-3.5 shrink-0' />
							) : check.level === 'warn' ? (
								<span className='mt-0.5 shrink-0 font-bold'>!</span>
							) : (
								<IconX className='mt-0.5 size-3.5 shrink-0' />
							)}
							{check.label}
						</li>
					))}
				</ul>
			</section>

			<section className='space-y-4'>
				<h3 className='font-heading text-sm font-semibold'>Search snippet</h3>
				<div className='space-y-1.5'>
					<Label htmlFor='meta-title'>SEO title override</Label>
					<Input
						id='meta-title'
						value={value.metaTitle}
						maxLength={200}
						placeholder='Defaults to the post title'
						onChange={(event) => onChange({ metaTitle: event.target.value })}
					/>
					<p
						className={cn(
							'text-[11px]',
							titleLen > 60 ? 'text-destructive' : 'text-muted-foreground',
						)}
					>
						{titleLen}/60 characters
					</p>
				</div>
				<div className='space-y-1.5'>
					<Label htmlFor='meta-desc'>Meta description</Label>
					<Textarea
						id='meta-desc'
						rows={3}
						value={value.metaDescription}
						maxLength={400}
						placeholder='Defaults to the excerpt'
						data-lenis-prevent
						onChange={(event) =>
							onChange({ metaDescription: event.target.value })
						}
					/>
					<p
						className={cn(
							'text-[11px]',
							descLen > 160 || (descLen > 0 && descLen < 50)
								? 'text-amber-600 dark:text-amber-400'
								: 'text-muted-foreground',
						)}
					>
						{descLen}/160 characters
					</p>
				</div>
			</section>

			<section className='space-y-3'>
				<h3 className='font-heading text-sm font-semibold'>Keywords</h3>
				<div className='space-y-1.5'>
					<Label htmlFor='focus-kw'>Focus keyword</Label>
					<Input
						id='focus-kw'
						value={value.focusKeyword}
						placeholder='e.g. tanstack start development'
						onChange={(event) => onChange({ focusKeyword: event.target.value })}
					/>
				</div>
				<div className='space-y-1.5'>
					<Label htmlFor='seo-kws'>Secondary keywords</Label>
					<div className='flex gap-2'>
						<Input
							id='seo-kws'
							value={keywordInput}
							placeholder='Add keyword…'
							onChange={(event) => setKeywordInput(event.target.value)}
							onKeyDown={(event) => {
								if (event.key === 'Enter') {
									event.preventDefault();
									addKeyword();
								}
							}}
						/>
						<Button
							type='button'
							variant='outline'
							size='sm'
							aria-label='Add keyword'
							onClick={addKeyword}
						>
							<IconPlus className='size-4' />
						</Button>
					</div>
					{value.seoKeywords.length > 0 ? (
						<ul className='flex flex-wrap gap-1.5 pt-1'>
							{value.seoKeywords.map((keyword) => (
								<li
									key={keyword}
									className='flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs'
								>
									{keyword}
									<button
										type='button'
										aria-label={`Remove ${keyword}`}
										className='text-muted-foreground hover:text-destructive'
										onClick={() =>
											onChange({
												seoKeywords: value.seoKeywords.filter(
													(item) => item !== keyword,
												),
											})
										}
									>
										<IconX className='size-3' />
									</button>
								</li>
							))}
						</ul>
					) : null}
				</div>
			</section>

			<section className='space-y-3'>
				<h3 className='font-heading text-sm font-semibold'>
					Key takeaways{' '}
					<span className='font-normal text-muted-foreground'>
						(AI extraction)
					</span>
				</h3>
				<p className='text-xs text-muted-foreground'>
					Rendered as a TL;DR box on the article and included in llms.txt and
					structured data.
				</p>
				{value.keyTakeaways.length > 0 ? (
					<ul className='space-y-2'>
						{value.keyTakeaways.map((row, index) => (
							<li key={row.id} className='flex items-center gap-2'>
								<Input
									value={row.text}
									aria-label={`Takeaway ${index + 1}`}
									placeholder={`Takeaway ${index + 1}`}
									onChange={(event) =>
										onChange({
											keyTakeaways: value.keyTakeaways.map((item) =>
												item.id === row.id
													? { ...item, text: event.target.value }
													: item,
											),
										})
									}
								/>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									aria-label='Remove takeaway'
									onClick={() =>
										onChange({
											keyTakeaways: value.keyTakeaways.filter(
												(item) => item.id !== row.id,
											),
										})
									}
								>
									<IconTrash className='size-4 text-muted-foreground' />
								</Button>
							</li>
						))}
					</ul>
				) : null}
				<div className='flex gap-2'>
					<Input
						value={takeawayInput}
						placeholder='Add a takeaway…'
						aria-label='New takeaway'
						onChange={(event) => setTakeawayInput(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') {
								event.preventDefault();
								addTakeaway();
							}
						}}
					/>
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={addTakeaway}
						className='gap-1.5'
					>
						<IconPlus className='size-3.5' /> Add
					</Button>
				</div>
			</section>

			<section className='space-y-3'>
				<h3 className='font-heading text-sm font-semibold'>
					FAQ{' '}
					<span className='font-normal text-muted-foreground'>
						(answer engines)
					</span>
				</h3>
				{value.faq.length > 0 ? (
					<ul className='space-y-2'>
						{value.faq.map((item, index) => (
							<li
								key={item.id}
								className='space-y-2 rounded-md border border-border p-2.5'
							>
								<div className='flex items-start gap-2'>
									<Input
										value={item.q}
										aria-label={`FAQ ${index + 1} question`}
										placeholder='Question'
										onChange={(event) =>
											onChange({
												faq: value.faq.map((entry) =>
													entry.id === item.id
														? { ...entry, q: event.target.value }
														: entry,
												),
											})
										}
									/>
									<Button
										type='button'
										variant='ghost'
										size='icon'
										aria-label='Remove FAQ'
										onClick={() =>
											onChange({
												faq: value.faq.filter((entry) => entry.id !== item.id),
											})
										}
									>
										<IconTrash className='size-4 text-muted-foreground' />
									</Button>
								</div>
								<Textarea
									rows={2}
									value={item.a}
									aria-label={`FAQ ${index + 1} answer`}
									placeholder='Answer'
									data-lenis-prevent
									onChange={(event) =>
										onChange({
											faq: value.faq.map((entry) =>
												entry.id === item.id
													? { ...entry, a: event.target.value }
													: entry,
											),
										})
									}
								/>
							</li>
						))}
					</ul>
				) : null}
				<div className='space-y-2 rounded-md border border-dashed border-border p-2.5'>
					<Input
						value={faqDraft.q}
						placeholder='Question'
						aria-label='New FAQ question'
						onChange={(event) =>
							setFaqDraft({ ...faqDraft, q: event.target.value })
						}
					/>
					<Textarea
						rows={2}
						value={faqDraft.a}
						placeholder='Answer'
						aria-label='New FAQ answer'
						data-lenis-prevent
						onChange={(event) =>
							setFaqDraft({ ...faqDraft, a: event.target.value })
						}
					/>
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={addFaq}
						className='gap-1.5'
					>
						<IconPlus className='size-3.5' /> Add FAQ
					</Button>
				</div>
			</section>

			<section className='space-y-3'>
				<h3 className='font-heading text-sm font-semibold'>Related services</h3>
				<p className='text-xs text-muted-foreground'>
					Cross-link the article to service pages to build topical clusters.
				</p>
				<ul
					data-lenis-prevent
					className='max-h-44 space-y-1 overflow-y-auto rounded-md border border-border p-2'
				>
					{serviceCategories.map((service) => {
						const checked = value.relatedServiceSlugs.includes(service.slug);
						return (
							<li key={service.slug}>
								<label className='flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-xs hover:bg-muted/60'>
									<input
										type='checkbox'
										checked={checked}
										onChange={() =>
											onChange({
												relatedServiceSlugs: checked
													? value.relatedServiceSlugs.filter(
															(slug) => slug !== service.slug,
														)
													: [...value.relatedServiceSlugs, service.slug],
											})
										}
									/>
									{service.name}
								</label>
							</li>
						);
					})}
				</ul>
			</section>

			<section className='space-y-3'>
				<h3 className='font-heading text-sm font-semibold'>Advanced</h3>
				<div className='space-y-1.5'>
					<Label htmlFor='canonical'>Canonical URL override</Label>
					<Input
						id='canonical'
						value={value.canonicalUrl}
						placeholder='https://… (only if republished elsewhere)'
						onChange={(event) => onChange({ canonicalUrl: event.target.value })}
					/>
				</div>
				<div className='space-y-1.5'>
					<Label htmlFor='og-image'>Social share image URL</Label>
					<Input
						id='og-image'
						value={value.ogImageUrl}
						placeholder='Defaults to the cover image'
						onChange={(event) => onChange({ ogImageUrl: event.target.value })}
					/>
				</div>
				<label className='flex items-center gap-2 text-sm'>
					<input
						type='checkbox'
						checked={value.noindex}
						onChange={(event) => onChange({ noindex: event.target.checked })}
					/>
					Keep this post out of search engines (noindex)
				</label>
			</section>

			<section className='space-y-3'>
				<h3 className='font-heading text-sm font-semibold'>Tags</h3>
				<div className='flex gap-2'>
					<Input
						id='post-tags'
						value={tagInput}
						placeholder='Add tag…'
						onChange={(event) => setTagInput(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') {
								event.preventDefault();
								addTag();
							}
						}}
					/>
					<Button
						type='button'
						variant='outline'
						size='sm'
						aria-label='Add tag'
						onClick={addTag}
					>
						<IconPlus className='size-4' />
					</Button>
				</div>
				{value.tags.length > 0 ? (
					<ul className='flex flex-wrap gap-1.5'>
						{value.tags.map((tag) => (
							<li
								key={tag}
								className='flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary'
							>
								{tag}
								<button
									type='button'
									aria-label={`Remove ${tag}`}
									className='hover:text-destructive'
									onClick={() =>
										onChange({
											tags: value.tags.filter((item) => item !== tag),
										})
									}
								>
									<IconX className='size-3' />
								</button>
							</li>
						))}
					</ul>
				) : null}
			</section>
		</div>
	);
}
