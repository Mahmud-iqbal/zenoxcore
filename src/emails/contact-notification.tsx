import { Heading, Link, Section, Text } from '@react-email/components';
import { site } from '@/lib/site';
import { EmailShell } from './components/email-shell';

const heading: React.CSSProperties = {
	margin: '36px 0 12px',
	fontSize: '26px',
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

const box: React.CSSProperties = {
	padding: '18px 22px',
	backgroundColor: '#241d3a',
	border: '1px solid #33284d',
	borderRadius: '14px',
};

const row: React.CSSProperties = {
	margin: '0 0 10px',
	fontSize: '14px',
	lineHeight: 1.6,
	color: '#c9c1dd',
};

const message: React.CSSProperties = {
	margin: '20px 0 0',
	padding: '18px 22px',
	backgroundColor: '#241d3a',
	border: '1px solid #33284d',
	borderRadius: '14px',
	fontSize: '14px',
	lineHeight: 1.7,
	color: '#e6e0f2',
	whiteSpace: 'pre-wrap',
};

const small: React.CSSProperties = {
	margin: '24px 0 0',
	fontSize: '12px',
	lineHeight: 1.6,
	color: '#8f86a8',
};

export type EnquiryEmailData = {
	name: string;
	email: string;
	phone?: string | null;
	service?: string | null;
	budget?: string | null;
	message: string;
	submittedAt: string;
};

export function ContactNotification(data: EnquiryEmailData) {
	return (
		<EmailShell
			preview={`New enquiry from ${data.name}`}
			footer={
				<Text style={small}>
					Submitted through the contact form at{' '}
					<Link href={`${site.url}/contact`} style={{ color: '#b69cff' }}>
						{site.url}/contact
					</Link>
					. Reply directly to this email to reach {data.name}.
				</Text>
			}
		>
			<Heading style={heading}>New enquiry from {data.name}</Heading>
			<Text style={text}>
				Someone just filled in the contact form. Details below — hitting reply
				goes straight to them.
			</Text>
			<Section style={box}>
				<p style={row}>
					<strong>Email:</strong>{' '}
					<Link href={`mailto:${data.email}`} style={{ color: '#b69cff' }}>
						{data.email}
					</Link>
				</p>
				<p style={row}>
					<strong>Phone:</strong> {data.phone ?? 'Not provided'}
				</p>
				<p style={row}>
					<strong>Service:</strong> {data.service ?? 'Not specified'}
				</p>
				<p style={row}>
					<strong>Budget:</strong> {data.budget ?? 'Not specified'}
				</p>
				<p style={{ ...row, margin: 0 }}>
					<strong>Submitted:</strong> {data.submittedAt}
				</p>
			</Section>
			<Text style={message}>{data.message}</Text>
		</EmailShell>
	);
}
