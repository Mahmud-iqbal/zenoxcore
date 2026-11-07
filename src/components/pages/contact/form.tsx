import { IconCheck, IconSend } from '@tabler/icons-react';
import { useForm } from '@tanstack/react-form';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { contact } from '@/components/layout/footer/content';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import {
	BUDGETS,
	type ContactFormValues,
	contactSchema,
	PROJECT_TYPES,
	submitContact,
} from '@/lib/contact';

type ProjectType = (typeof PROJECT_TYPES)[number];
type Budget = (typeof BUDGETS)[number];

const defaultValues: ContactFormValues = {
	name: '',
	email: '',
	company: '',
	projectType: undefined,
	serviceSlug: '',
	budget: undefined,
	message: '',
	consent: false,
};

export function ContactForm({
	service,
}: {
	service?: { slug: string; name: string };
}) {
	const [submitted, setSubmitted] = useState(false);

	const form = useForm({
		defaultValues: {
			...defaultValues,
			serviceSlug: service?.slug ?? '',
		},
		validators: {
			onBlur: contactSchema,
			onSubmit: contactSchema,
		},
		onSubmit: async ({ value }) => {
			try {
				const result = await submitContact({ data: value });

				if (!result.ok) {
					throw new Error('Contact form submission failed.');
				}

				setSubmitted(true);
			} catch {
				toast.error(
					'Something went wrong sending your message. Please try again or email us directly.',
				);
			}
		},
	});

	if (submitted) {
		return (
			<Card>
				<CardContent className='flex flex-col items-center px-6 py-16 text-center'>
					<span className='flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30'>
						<IconCheck className='size-7' aria-hidden />
					</span>
					<h2 className='mt-6 text-2xl font-semibold tracking-tight'>
						Thanks, your message is in.
					</h2>
					<p className='mt-2 max-w-sm leading-relaxed text-muted-foreground'>
						Your message has been received.
					</p>
					<Button
						type='button'
						variant='outline'
						className='mt-8'
						onClick={() => {
							form.reset();
							setSubmitted(false);
						}}
					>
						Send another message
					</Button>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Tell us about your project</CardTitle>
				<CardDescription>
					Share a few details and we will come back with next steps.
					{service ? (
						<span className='mt-2 block font-medium text-foreground'>
							Service selected: {service.name}
						</span>
					) : null}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					id='contact-form'
					noValidate
					onSubmit={(event) => {
						event.preventDefault();
						form.handleSubmit();
					}}
				>
					<FieldGroup>
						<div className='grid gap-5 sm:grid-cols-2'>
							<form.Field name='name'>
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;

									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Name</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(event) =>
													field.handleChange(event.target.value)
												}
												aria-invalid={isInvalid}
												aria-describedby={
													isInvalid ? `${field.name}-error` : undefined
												}
												autoComplete='name'
												placeholder='Your name'
											/>
											{isInvalid && (
												<FieldError
													id={`${field.name}-error`}
													errors={field.state.meta.errors}
												/>
											)}
										</Field>
									);
								}}
							</form.Field>

							<form.Field name='email'>
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;

									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>Email</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												type='email'
												value={field.state.value}
												onBlur={field.handleBlur}
												onChange={(event) =>
													field.handleChange(event.target.value)
												}
												aria-invalid={isInvalid}
												aria-describedby={
													isInvalid ? `${field.name}-error` : undefined
												}
												autoComplete='email'
												placeholder='you@company.com'
											/>
											{isInvalid && (
												<FieldError
													id={`${field.name}-error`}
													errors={field.state.meta.errors}
												/>
											)}
										</Field>
									);
								}}
							</form.Field>
						</div>

						<div className='grid gap-5 sm:grid-cols-2'>
							<form.Field name='company'>
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;

									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												Company <span className='font-normal'>(optional)</span>
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												value={field.state.value ?? ''}
												onBlur={field.handleBlur}
												onChange={(event) =>
													field.handleChange(event.target.value)
												}
												aria-invalid={isInvalid}
												aria-describedby={
													isInvalid ? `${field.name}-error` : undefined
												}
												autoComplete='organization'
												placeholder='Company name'
											/>
											{isInvalid && (
												<FieldError
													id={`${field.name}-error`}
													errors={field.state.meta.errors}
												/>
											)}
										</Field>
									);
								}}
							</form.Field>

							<form.Field name='projectType'>
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid;

									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												Project type{' '}
												<span className='font-normal'>(optional)</span>
											</FieldLabel>
											<NativeSelect
												id={field.name}
												name={field.name}
												value={field.state.value ?? ''}
												onBlur={field.handleBlur}
												onChange={(event) => {
													const value = event.target.value;
													field.handleChange(
														value === '' ? undefined : (value as ProjectType),
													);
												}}
												aria-invalid={isInvalid}
												aria-describedby={
													isInvalid ? `${field.name}-error` : undefined
												}
												className='w-full'
											>
												<NativeSelectOption value=''>
													Select a project type
												</NativeSelectOption>
												{PROJECT_TYPES.map((type) => (
													<NativeSelectOption key={type} value={type}>
														{type}
													</NativeSelectOption>
												))}
											</NativeSelect>
											{isInvalid && (
												<FieldError
													id={`${field.name}-error`}
													errors={field.state.meta.errors}
												/>
											)}
										</Field>
									);
								}}
							</form.Field>
						</div>

						<form.Field name='budget'>
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;

								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>
											Budget <span className='font-normal'>(optional)</span>
										</FieldLabel>
										<NativeSelect
											id={field.name}
											name={field.name}
											value={field.state.value ?? ''}
											onBlur={field.handleBlur}
											onChange={(event) => {
												const value = event.target.value;
												field.handleChange(
													value === '' ? undefined : (value as Budget),
												);
											}}
											aria-invalid={isInvalid}
											aria-describedby={
												isInvalid ? `${field.name}-error` : undefined
											}
											className='w-full'
										>
											<NativeSelectOption value=''>
												Select a budget range
											</NativeSelectOption>
											{BUDGETS.map((budget) => (
												<NativeSelectOption key={budget} value={budget}>
													{budget}
												</NativeSelectOption>
											))}
										</NativeSelect>
										<FieldDescription>
											A rough range is enough. It helps us scope the work.
										</FieldDescription>
										{isInvalid && (
											<FieldError
												id={`${field.name}-error`}
												errors={field.state.meta.errors}
											/>
										)}
									</Field>
								);
							}}
						</form.Field>

						<form.Field name='message'>
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;

								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>
											Project details
										</FieldLabel>
										<Textarea
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
											aria-invalid={isInvalid}
											aria-describedby={
												isInvalid ? `${field.name}-error` : undefined
											}
											placeholder='What are you building, and what does success look like?'
											rows={6}
											className='min-h-32 resize-y'
										/>
										<FieldDescription>
											Include goals, timeline and anything already in place.
										</FieldDescription>
										{isInvalid && (
											<FieldError
												id={`${field.name}-error`}
												errors={field.state.meta.errors}
											/>
										)}
									</Field>
								);
							}}
						</form.Field>

						<form.Field name='consent'>
							{(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;

								return (
									<Field
										orientation='horizontal'
										data-invalid={isInvalid}
										className='items-start'
									>
										<Checkbox
											id={field.name}
											name={field.name}
											checked={field.state.value}
											onCheckedChange={(checked) =>
												field.handleChange(checked === true)
											}
											onBlur={field.handleBlur}
											aria-invalid={isInvalid}
											aria-describedby={
												isInvalid ? `${field.name}-error` : undefined
											}
											className='mt-0.5'
										/>
										<FieldContent>
											<FieldLabel
												htmlFor={field.name}
												className='font-normal leading-relaxed'
											>
												I agree to ZenoxCore contacting me about this enquiry.
											</FieldLabel>
											<FieldDescription>
												We store this message in our admin inbox to respond. For
												deletion requests or retention details, email{' '}
												<a
													className='underline'
													href={`mailto:${contact.email}`}
												>
													{contact.email}
												</a>
												. See the{' '}
												<Link to='/privacy' className='underline'>
													Privacy Policy
												</Link>{' '}
												for retention and data-rights information.
											</FieldDescription>
											{isInvalid && (
												<FieldError
													id={`${field.name}-error`}
													errors={field.state.meta.errors}
												/>
											)}
										</FieldContent>
									</Field>
								);
							}}
						</form.Field>

						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									type='submit'
									size='lg'
									disabled={!canSubmit || isSubmitting}
									className='w-full sm:w-fit'
								>
									<IconSend className='size-4' aria-hidden />
									{isSubmitting ? 'Sending...' : 'Send message'}
								</Button>
							)}
						</form.Subscribe>
					</FieldGroup>
				</form>
			</CardContent>
		</Card>
	);
}
