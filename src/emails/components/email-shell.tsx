import {
	Body,
	Container,
	Head,
	Hr,
	Html,
	Preview,
	Section,
} from '@react-email/components';
import type { ReactNode } from 'react';
import { site } from '@/lib/site';

const body: React.CSSProperties = {
	backgroundColor: '#14101f',
	margin: 0,
	padding: '32px 12px',
	fontFamily:
		'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
};

const container: React.CSSProperties = {
	maxWidth: '580px',
	margin: '0 auto',
	backgroundColor: '#1d1830',
	border: '1px solid #33284d',
	borderRadius: '20px',
	padding: '40px 40px 28px',
};

const wordmark: React.CSSProperties = {
	margin: 0,
	fontSize: '22px',
	fontWeight: 700,
	letterSpacing: '-0.02em',
	color: '#f5f2fb',
};

const tagline: React.CSSProperties = {
	margin: '6px 0 0',
	fontSize: '12px',
	letterSpacing: '0.12em',
	textTransform: 'uppercase',
	color: '#a89bc4',
};

const divider: React.CSSProperties = {
	border: 'none',
	borderTop: '1px solid #33284d',
	margin: '32px 0 20px',
};

type EmailShellProps = {
	preview: string;
	children: ReactNode;
	footer?: ReactNode;
};

export function EmailShell({ preview, children, footer }: EmailShellProps) {
	return (
		<Html lang='en'>
			<Head />
			<Preview>{preview}</Preview>
			<Body style={body}>
				<Container style={container}>
					<Section>
						<p style={wordmark}>
							Zenox<span style={{ color: '#b69cff' }}>Core</span>
						</p>
						<p style={tagline}>{site.slogan}</p>
					</Section>
					{children}
					<Hr style={divider} />
					<Section>{footer}</Section>
				</Container>
			</Body>
		</Html>
	);
}
