import { Button, Heading, Text } from '@react-email/components';
import { site } from '@/lib/site';
import { EmailShell } from './components/email-shell';

const heading: React.CSSProperties = {
	margin: '36px 0 12px',
	fontSize: '28px',
	lineHeight: 1.2,
	letterSpacing: '-0.02em',
	color: '#f5f2fb',
};

const text: React.CSSProperties = {
	margin: '0 0 16px',
	fontSize: '15px',
	lineHeight: 1.7,
	color: '#c9c1dd',
};

const button: React.CSSProperties = {
	display: 'inline-block',
	marginTop: '28px',
	padding: '14px 26px',
	backgroundColor: '#7c5cff',
	borderRadius: '10px',
	color: '#ffffff',
	fontSize: '14px',
	fontWeight: 600,
	textDecoration: 'none',
};

type NewsletterActivationProps = {
	confirmUrl: string;
};

/** Sent before a visitor joins the list. Nothing is mailed until they click. */
export function NewsletterActivation({
	confirmUrl,
}: NewsletterActivationProps) {
	return (
		<EmailShell
			preview='Confirm your address to join the newsletter.'
			footer={
				<Text style={{ ...text, fontSize: '12px', margin: 0 }}>
					You received this email because someone subscribed to the {site.name}{' '}
					newsletter at {site.url}. If that wasn't you, ignore this email — no
					emails will be sent.
				</Text>
			}
		>
			<Heading style={heading}>One more step.</Heading>
			<Text style={text}>
				Thanks for signing up. Confirm your email address to join the{' '}
				{site.name} newsletter — you won't receive anything until you do.
			</Text>
			<Text style={text}>
				You'll get short notes on design, development and growth. Occasional,
				never noisy, and easy to leave at any time.
			</Text>
			<Button href={confirmUrl} style={button}>
				Confirm my subscription →
			</Button>
			<Text style={{ ...text, margin: '28px 0 0', fontSize: '13px' }}>
				If you didn't sign up, you can safely ignore this email.
			</Text>
		</EmailShell>
	);
}
