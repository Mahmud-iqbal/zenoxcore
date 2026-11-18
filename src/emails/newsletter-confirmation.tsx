import { Button, Heading, Link, Section, Text } from '@react-email/components';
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

const list: React.CSSProperties = {
	margin: '16px 0 0',
	padding: '18px 22px',
	backgroundColor: '#241d3a',
	border: '1px solid #33284d',
	borderRadius: '14px',
};

const listItem: React.CSSProperties = {
	margin: '0 0 10px',
	fontSize: '14px',
	lineHeight: 1.6,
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

const footerLink: React.CSSProperties = {
	color: '#b69cff',
	fontSize: '12px',
};

type NewsletterConfirmationProps = {
	unsubscribeUrl: string;
};

export function NewsletterConfirmation({
	unsubscribeUrl,
}: NewsletterConfirmationProps) {
	return (
		<EmailShell
			preview="You're on the list — here's what to expect."
			footer={
				<>
					<Text style={{ ...text, fontSize: '12px', margin: '0 0 8px' }}>
						You received this email because you subscribed to the {site.name}{' '}
						newsletter at {site.url}.
					</Text>
					<Text style={{ margin: 0, fontSize: '12px', lineHeight: 1.6 }}>
						Don't want these emails?{' '}
						<Link href={unsubscribeUrl} style={footerLink}>
							Unsubscribe
						</Link>
					</Text>
				</>
			}
		>
			<Heading style={heading}>Welcome to the list.</Heading>
			<Text style={text}>
				Thanks for subscribing to {site.name}. You're on the list — no
				confirmation step needed.
			</Text>
			<Text style={text}>Here's what you can expect from us:</Text>
			<Section style={list}>
				<p style={listItem}>✦ Short notes on design, development and growth.</p>
				<p style={listItem}>
					✦ Practical lessons from the work we do every day.
				</p>
				<p style={listItem}>
					✦ Occasional updates — never more than you'd want.
				</p>
			</Section>
			<Button href={`${site.url}/work`} style={button}>
				See what we build →
			</Button>
			<Text style={{ ...text, margin: '28px 0 0', fontSize: '13px' }}>
				If you no longer want these emails, use the unsubscribe link below.
			</Text>
		</EmailShell>
	);
}
