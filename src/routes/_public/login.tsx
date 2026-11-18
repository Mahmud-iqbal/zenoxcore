import { zodResolver } from '@hookform/resolvers/zod';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { pageSeo } from '@/lib/seo';
import { getSession } from '@/server/session';

export const Route = createFileRoute('/_public/login')({
	beforeLoad: async () => {
		const session = await getSession();
		if (session) throw redirect({ to: '/dashboard' });
	},
	head: () =>
		pageSeo({
			title: 'Sign in — ZenoxCore',
			description: 'Sign in to the ZenoxCore dashboard.',
			path: '/login',
			noindex: true,
		}),
	component: LoginPage,
});

const loginSchema = z.object({
	email: z.email('Enter a valid email address'),
	password: z.string().min(1, 'Enter your password'),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginForm() {
	const navigate = useNavigate();
	const [serverError, setServerError] = useState<string | null>(null);
	const [showPassword, setShowPassword] = useState(false);
	const form = useForm<LoginValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: '', password: '' },
	});

	const onSubmit = form.handleSubmit(async (values) => {
		setServerError(null);
		const { error } = await authClient.signIn.email({
			email: values.email,
			password: values.password,
		});

		if (error) {
			setServerError(error.message ?? 'Sign in failed. Please try again.');
			return;
		}

		await navigate({ to: '/dashboard', replace: true });
	});

	const emailError = form.formState.errors.email;
	const passwordError = form.formState.errors.password;

	return (
		<form onSubmit={onSubmit} noValidate>
			<FieldGroup>
				<Field data-invalid={emailError ? true : undefined}>
					<FieldLabel htmlFor='email'>Email address</FieldLabel>
					<Input
						id='email'
						type='email'
						autoComplete='username'
						placeholder='you@company.com'
						aria-invalid={emailError ? true : undefined}
						{...form.register('email')}
					/>
					<FieldError errors={[emailError]} />
				</Field>

				<Field data-invalid={passwordError ? true : undefined}>
					<FieldLabel htmlFor='password'>Password</FieldLabel>
					<div className='relative'>
						<Input
							id='password'
							type={showPassword ? 'text' : 'password'}
							autoComplete='current-password'
							className='pr-10'
							aria-invalid={passwordError ? true : undefined}
							{...form.register('password')}
						/>
						<button
							type='button'
							onClick={() => setShowPassword((visible) => !visible)}
							aria-label={showPassword ? 'Hide password' : 'Show password'}
							aria-pressed={showPassword}
							className='absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
						>
							{showPassword ? (
								<IconEyeOff className='size-4' aria-hidden />
							) : (
								<IconEye className='size-4' aria-hidden />
							)}
						</button>
					</div>
					<FieldError errors={[passwordError]} />
				</Field>

				{serverError ? <FieldError>{serverError}</FieldError> : null}

				<Button type='submit' disabled={form.formState.isSubmitting}>
					{form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
				</Button>
			</FieldGroup>
		</form>
	);
}

function LoginPage() {
	return (
		<main className='section-light bg-background px-4 py-16 lg:py-24'>
			<div className='mx-auto w-full max-w-sm'>
				<Card className='border border-border bg-card shadow-sm'>
					<CardHeader>
						<CardTitle className='font-heading text-xl'>
							Dashboard sign in
						</CardTitle>
						<CardDescription>
							This area is restricted to the ZenoxCore team.
						</CardDescription>
					</CardHeader>
					<CardContent className='pt-2'>
						<LoginForm />
					</CardContent>
				</Card>
			</div>
		</main>
	);
}
