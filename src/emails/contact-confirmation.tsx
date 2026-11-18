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

const detailBox: React.CSSProperties = {
	margin: '20px 0 0',
	padding: '18px 22px',
	backgroundColor: '#241d3a',
	border: '1px solid #33284d',
	borderRadius: '14px',
};

const detailText: React.CSSProperties = {
	margin: '0 0 8px',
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

const small: React.CSSProperties = {
	margin: '24px 0 0',
	fontSize: '12px',
	lineHeight: 1.6,
	color: '#8f86a8',
};

type ContactConfirmationProps = {
	name: string;
	service?: string | null;
};

export function ContactConfirmation({
	name,
	service,
}: ContactConfirmationProps) {
	return (
		<EmailShell
			preview="We've got your message — we'll reply within one working day."
			footer={
				<Text style={small}>
					You received this because you contacted {site.name} at{' '}
					<Link href={`${site.url}/contact`} style={{ color: '#b69cff' }}>
						{site.url}/contact
					</Link>
					.
				</Text>
			}
		>
			<Heading style={heading}>Thanks, {name.split(' ')[0]}.</Heading>
			<Text style={text}>
				Your message is with us. A real person will read it and reply within one
				working day, usually with a couple of questions so we can point you in
				the right direction.
			</Text>
			<Section style={detailBox}>
				<p style={detailText}>
					<strong>Interested in:</strong> {service ?? 'a new project'}
				</p>
				<p style={{ ...detailText, margin: 0 }}>
					<strong>What happens next:</strong> we read your message, reply with
					questions, then set up a short discovery call if it's a fit.
				</p>
			</Section>
			<Button href={`${site.url}/services`} style={button}>
				Explore our services →
			</Button>
			<Text style={small}>
				This is an automated email — please don't reply here. If you need to add
				anything, write to{' '}
				<Link href={`mailto:${site.email}`} style={{ color: '#b69cff' }}>
					{site.email}
				</Link>
				.
			</Text>
		</EmailShell>
	);
}
