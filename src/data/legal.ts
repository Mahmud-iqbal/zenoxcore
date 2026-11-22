import { site } from '@/lib/site';

/*
 * PLACEHOLDER CONTENT: these documents are a starting point, not legal advice.
 * Have them reviewed by a qualified lawyer and replace the governing-law
 * wording with the correct jurisdiction before launch.
 */

export type LegalBlock =
	| { type: 'paragraph'; text: string }
	| { type: 'list'; items: string[] };

export type LegalSection = {
	id: string;
	title: string;
	blocks: LegalBlock[];
};

export type LegalDocument = {
	title: string;
	description: string;
	/** Draft documents show a prominent review notice until legal signs off. */
	draft?: boolean;
	updated: string;
	contactTitle: string;
	contactText: string;
	intro: string[];
	sections: LegalSection[];
};

export const LEGAL_CONTACT_EMAIL = site.email;

export const terms: LegalDocument = {
	title: 'Terms of Service',
	draft: true,
	description:
		'The terms that govern your use of the ZenoxCore website and services.',
	updated: '27 October 2026',
	contactTitle: 'Questions about these terms?',
	contactText:
		'If anything here is unclear, contact us before you engage our services.',
	intro: [
		'These Terms of Service ("Terms") govern your access to and use of the ZenoxCore website and any services we provide. They form a legal agreement between you and ZenoxCore.',
		'By using our website or engaging us for a project, you agree to these Terms. If you do not agree, do not use the website or our services.',
	],
	sections: [
		{
			id: 'agreement',
			title: 'Agreement and scope',
			blocks: [
				{
					type: 'paragraph',
					text: 'If you are entering into these Terms on behalf of a company or other legal entity, you confirm that you have authority to bind that entity. In that case, "you" refers to that entity.',
				},
				{
					type: 'paragraph',
					text: 'Where a signed proposal, statement of work or master services agreement ("Project Agreement") conflicts with these Terms, the Project Agreement takes precedence for that project.',
				},
			],
		},
		{
			id: 'services',
			title: 'Our services',
			blocks: [
				{
					type: 'paragraph',
					text: 'We provide digital agency services, including web development, custom software, AI and automation, search and growth, consulting, support and maintenance.',
				},
				{
					type: 'paragraph',
					text: 'The specific services, deliverables, assumptions, timeline and fees for a project are set out in the Project Agreement. Anything not expressly included is out of scope.',
				},
			],
		},
		{
			id: 'quotes',
			title: 'Quotes and proposals',
			blocks: [
				{
					type: 'paragraph',
					text: 'Quotes and proposals are valid for 30 days unless we state otherwise.',
				},
				{
					type: 'paragraph',
					text: 'A contract is formed when you accept a proposal in writing or pay the deposit we request. We may decline a project or cancel an unaccepted proposal at any time before work begins.',
				},
				{
					type: 'paragraph',
					text: 'Estimates are based on the information available at the time. If the scope or assumptions change, we will discuss the impact with you before continuing.',
				},
			],
		},
		{
			id: 'fees',
			title: 'Fees and payment',
			blocks: [
				{
					type: 'paragraph',
					text: 'Fees are set out in the Project Agreement and exclude applicable taxes unless stated otherwise. You are responsible for all taxes, duties and third-party charges.',
				},
				{
					type: 'paragraph',
					text: 'Unless the Project Agreement says otherwise, we require a deposit before work begins and payment of each invoice within 14 days of the invoice date.',
				},
				{
					type: 'paragraph',
					text: 'Late payment may result in work being paused and interest at the lower of 1.5% per month or the maximum rate permitted by law. You remain responsible for reasonable collection costs.',
				},
				{
					type: 'paragraph',
					text: 'Third-party costs such as hosting, domains, software licences, advertising spend and API usage are not included unless stated. We may bill them at cost or ask you to pay the provider directly.',
				},
			],
		},
		{
			id: 'client-responsibilities',
			title: 'Your responsibilities',
			blocks: [
				{
					type: 'paragraph',
					text: 'You agree to provide accurate information, timely feedback, approvals, content, access and resources reasonably required for the project.',
				},
				{
					type: 'paragraph',
					text: 'You confirm that you own or have permission to use all content, trademarks, data and materials you provide, and that our use of them as part of the project will not infringe the rights of anyone else.',
				},
				{
					type: 'paragraph',
					text: 'You are responsible for keeping backups of your own data and accounts unless we have agreed in writing to manage backups.',
				},
				{
					type: 'paragraph',
					text: 'Delays or additional work caused by late materials, access or approvals may change the timeline and fees.',
				},
			],
		},
		{
			id: 'changes',
			title: 'Changes and additional work',
			blocks: [
				{
					type: 'paragraph',
					text: 'Changes to the scope, deliverables or timeline must be agreed in writing. We may issue a change order describing the additional work, cost and schedule impact.',
				},
				{
					type: 'paragraph',
					text: 'We will not carry out chargeable additional work without your approval, except where urgent work is needed to prevent harm or data loss.',
				},
			],
		},
		{
			id: 'revisions',
			title: 'Revisions and acceptance',
			blocks: [
				{
					type: 'paragraph',
					text: 'The Project Agreement sets out the number of revision rounds included. Additional revisions may be charged at our standard rates.',
				},
				{
					type: 'paragraph',
					text: 'You must review each deliverable within 7 days of delivery and report any material defects or deviations from the agreed scope. If you do not respond within that period, the deliverable is deemed accepted.',
				},
				{
					type: 'paragraph',
					text: 'We will correct genuine defects in our work at no additional cost. Changes of mind, new requirements and subjective preferences are treated as new work.',
				},
			],
		},
		{
			id: 'intellectual-property',
			title: 'Intellectual property',
			blocks: [
				{
					type: 'paragraph',
					text: 'We retain all rights in our pre-existing materials, tools, frameworks, know-how, templates and other intellectual property. Where these are incorporated into a deliverable, we grant you a non-exclusive, non-transferable licence to use them as part of that deliverable.',
				},
				{
					type: 'paragraph',
					text: 'Once you have paid all fees for a project, you own the final deliverables created specifically for you under the Project Agreement, excluding third-party materials and our pre-existing materials.',
				},
				{
					type: 'paragraph',
					text: 'Third-party materials remain subject to their own licences. You are responsible for complying with those licences.',
				},
				{
					type: 'paragraph',
					text: 'Unless you tell us otherwise in writing, we may display the work in our portfolio and marketing materials. You may withdraw this permission at any time, but we are not required to remove historical printed materials.',
				},
				{
					type: 'paragraph',
					text: 'You retain ownership of all materials you provide to us.',
				},
			],
		},
		{
			id: 'third-party-services',
			title: 'Third-party services',
			blocks: [
				{
					type: 'paragraph',
					text: 'Projects may depend on third-party products and services, including hosting, content management systems, payment providers, APIs and analytics.',
				},
				{
					type: 'paragraph',
					text: 'We are not responsible for the availability, performance, security, pricing or changes made by third-party providers. Their terms and privacy policies apply to your use of them.',
				},
				{
					type: 'paragraph',
					text: 'Unless agreed otherwise, you are responsible for opening and maintaining third-party accounts and paying their fees.',
				},
			],
		},
		{
			id: 'confidentiality',
			title: 'Confidentiality',
			blocks: [
				{
					type: 'paragraph',
					text: 'Each party agrees to protect the confidential information of the other party, use it only for the project, and not disclose it except to personnel and contractors who need to know and are bound by confidentiality obligations.',
				},
				{
					type: 'paragraph',
					text: 'Confidential information does not include information that is public, independently developed, received from a third party without breach, or required to be disclosed by law.',
				},
				{
					type: 'paragraph',
					text: 'These obligations survive the end of the agreement.',
				},
			],
		},
		{
			id: 'warranties',
			title: 'Warranties and disclaimers',
			blocks: [
				{
					type: 'paragraph',
					text: 'We will perform our services with reasonable skill and care and in accordance with the Project Agreement.',
				},
				{
					type: 'paragraph',
					text: 'To the fullest extent permitted by law, the website and services are provided on an "as is" and "as available" basis. We do not warrant uninterrupted or error-free operation, or any specific business, traffic, ranking or revenue outcome.',
				},
				{
					type: 'paragraph',
					text: 'We do not warrant third-party products or services. You are responsible for testing deliverables in your own environment before relying on them.',
				},
			],
		},
		{
			id: 'liability',
			title: 'Limitation of liability',
			blocks: [
				{
					type: 'paragraph',
					text: 'To the fullest extent permitted by law, neither party is liable for indirect, incidental, special, consequential or punitive damages, or for loss of profits, revenue, data, goodwill or business opportunity, even if advised of the possibility.',
				},
				{
					type: 'paragraph',
					text: 'Our total aggregate liability arising out of or in connection with a project is limited to the fees you paid to us for that project in the 6 months before the event giving rise to the claim.',
				},
				{
					type: 'paragraph',
					text: 'Nothing in these Terms limits liability that cannot lawfully be limited, including liability for death or personal injury caused by negligence, fraud or wilful misconduct.',
				},
			],
		},
		{
			id: 'termination',
			title: 'Term and termination',
			blocks: [
				{
					type: 'paragraph',
					text: 'Either party may terminate a Project Agreement for material breach if the breach is not remedied within 14 days of written notice.',
				},
				{
					type: 'paragraph',
					text: 'You may terminate a project for convenience with 14 days written notice. You must pay for all work performed and non-cancellable commitments incurred up to the termination date.',
				},
				{
					type: 'paragraph',
					text: 'We may suspend or terminate services if invoices remain unpaid, if we are required to do so by law, or if continuing would create a security or legal risk.',
				},
				{
					type: 'paragraph',
					text: 'On termination, you must pay outstanding fees and we will provide the work product you have paid for. Sections that by their nature should survive termination will continue to apply.',
				},
			],
		},
		{
			id: 'force-majeure',
			title: 'Force majeure',
			blocks: [
				{
					type: 'paragraph',
					text: 'Neither party is liable for a delay or failure caused by an event beyond its reasonable control, including natural disasters, war, civil unrest, strikes, government action, widespread internet or utility failures, or a third-party service outage.',
				},
				{
					type: 'paragraph',
					text: 'Payment obligations are not excused by force majeure. The affected party will notify the other and use reasonable efforts to resume performance.',
				},
			],
		},
		{
			id: 'governing-law',
			title: 'Governing law and disputes',
			blocks: [
				{
					type: 'paragraph',
					text: 'These Terms are governed by the laws of the jurisdiction in which ZenoxCore is established, without regard to conflict-of-law rules.',
				},
				{
					type: 'paragraph',
					text: 'Before starting formal proceedings, the parties will try in good faith to resolve the dispute through discussion for at least 30 days. Disputes that cannot be resolved will be subject to the exclusive jurisdiction of the courts of that jurisdiction.',
				},
				{
					type: 'paragraph',
					text: 'Nothing in this section prevents either party from seeking urgent injunctive or other equitable relief.',
				},
			],
		},
		{
			id: 'changes-to-terms',
			title: 'Changes to these terms',
			blocks: [
				{
					type: 'paragraph',
					text: 'We may update these Terms from time to time. The current version will be posted on this page with a new effective date.',
				},
				{
					type: 'paragraph',
					text: 'If we make material changes, we will take reasonable steps to notify you, such as posting a notice on the website or emailing active clients. Changes apply from the date they are posted, unless stated otherwise. Continued use of the website or services after that date means you accept the updated Terms.',
				},
			],
		},
	],
};

export const privacy: LegalDocument = {
	title: 'Privacy Policy',
	draft: true,
	description:
		'How ZenoxCore collects, uses and protects your personal information.',
	updated: '27 October 2026',
	contactTitle: 'Questions about your data?',
	contactText:
		'Email us to exercise your rights, ask a question, or raise a concern about how we handle personal information.',
	intro: [
		'This Privacy Policy explains how ZenoxCore collects, uses and shares personal information when you visit our website, contact us, or engage our services.',
		'For the purposes of applicable data protection law, ZenoxCore is the controller of the personal information described in this policy. If we process personal information on behalf of a client, we act as a processor and do so under the instructions of the client and our data processing agreement.',
	],
	sections: [
		{
			id: 'information-we-collect',
			title: 'Information we collect',
			blocks: [
				{
					type: 'list',
					items: [
						'Contact details: your name, email address, phone number, company and role.',
						'Project information: messages, briefs, requirements, files, feedback and other information you share with us.',
						'Billing information: company name, billing contact, address, tax identifiers and payment status. We do not store full payment card details; payments are handled by third-party payment providers.',
						'Technical information: IP address, browser and device type, operating system, pages visited, referring URL, approximate location and cookie identifiers.',
						'Recruitment information: if you apply for a role, your CV, contact details and any information you include in your application.',
					],
				},
			],
		},
		{
			id: 'how-we-collect',
			title: 'How we collect information',
			blocks: [
				{
					type: 'paragraph',
					text: 'We collect personal information directly from you when you fill in a form, email or call us, sign a contract or provide project materials.',
				},
				{
					type: 'paragraph',
					text: 'We collect some information automatically when you use the website, such as server logs and analytics data.',
				},
				{
					type: 'paragraph',
					text: 'We may receive information from third parties, such as referrals, publicly available sources, payment providers and service providers that support our operations.',
				},
			],
		},
		{
			id: 'how-we-use',
			title: 'How we use information',
			blocks: [
				{
					type: 'list',
					items: [
						'Respond to enquiries, prepare proposals and communicate about projects.',
						'Provide, deliver and support our services.',
						'Manage client relationships, accounts and billing.',
						'Process payments and comply with tax and accounting obligations.',
						'Operate, secure, maintain and improve our website and services.',
						'Send service updates and, where permitted, marketing communications.',
						'Detect and prevent fraud, abuse and security incidents.',
						'Evaluate job applications.',
						'Comply with legal obligations and enforce our agreements.',
					],
				},
			],
		},
		{
			id: 'legal-bases',
			title: 'Legal bases for processing',
			blocks: [
				{
					type: 'paragraph',
					text: 'Where data protection law requires a legal basis, we rely on one or more of the following:',
				},
				{
					type: 'list',
					items: [
						'Contract: to take steps at your request before entering a contract, or to perform a contract with you.',
						'Legitimate interests: to operate and improve our business, secure our systems, communicate with business contacts and market our services, where those interests are not overridden by your rights.',
						'Consent: for optional cookies, analytics or marketing where consent is required. You can withdraw consent at any time.',
						'Legal obligation: to comply with tax, accounting, fraud-prevention and other legal requirements.',
						'Vital interests: where necessary to protect the life of someone.',
					],
				},
				{
					type: 'paragraph',
					text: 'Where we rely on legitimate interests, we carry out a balancing assessment and give you the right to object.',
				},
			],
		},
		{
			id: 'cookies',
			title: 'Cookies and analytics',
			blocks: [
				{
					type: 'paragraph',
					text: 'We use cookies and similar technologies that are necessary for the website to function, such as security and load-balancing cookies.',
				},
				{
					type: 'paragraph',
					text: 'Where we use optional analytics or marketing cookies, we will ask for your consent first where required by law. You can change your choices at any time through the cookie settings or your browser.',
				},
				{
					type: 'paragraph',
					text: 'Blocking or deleting cookies may affect how the website works. We do not control third-party cookies set by services we link to or embed.',
				},
			],
		},
		{
			id: 'sharing',
			title: 'How we share information',
			blocks: [
				{
					type: 'paragraph',
					text: 'We do not sell personal information. We share it only as described below:',
				},
				{
					type: 'list',
					items: [
						'Service providers: hosting, analytics, email, payment, CRM, project management and IT providers that process information on our behalf under written contracts.',
						'Professional advisers: lawyers, accountants, auditors and insurers where needed.',
						'Authorities: courts, regulators and law enforcement where required by law, or where necessary to protect our rights, property or safety.',
						'Business transfers: a buyer or successor in connection with a merger, acquisition, financing or sale of assets, subject to appropriate confidentiality.',
					],
				},
				{
					type: 'paragraph',
					text: 'We require processors to protect personal information and use it only for the purposes we specify.',
				},
			],
		},
		{
			id: 'international-transfers',
			title: 'International transfers',
			blocks: [
				{
					type: 'paragraph',
					text: 'We are a remote-first business and our service providers may process personal information in countries other than your own.',
				},
				{
					type: 'paragraph',
					text: 'Where we transfer personal information internationally, we use appropriate safeguards required by law, such as adequacy decisions, standard contractual clauses and supplementary measures.',
				},
			],
		},
		{
			id: 'retention',
			title: 'How long we keep information',
			blocks: [
				{
					type: 'paragraph',
					text: 'We retain personal information only for as long as necessary for the purposes described in this policy, including to perform contracts, comply with legal, tax and accounting obligations, resolve disputes and enforce agreements.',
				},
				{
					type: 'paragraph',
					text: 'As a guide, we typically retain enquiry and marketing information for up to 24 months after our last interaction, and client, project and billing records for up to 6 years after the end of the project. Retention periods may be longer where required by law or during an ongoing dispute.',
				},
				{
					type: 'paragraph',
					text: 'We may retain aggregated or anonymised information that cannot identify you.',
				},
			],
		},
		{
			id: 'security',
			title: 'How we protect information',
			blocks: [
				{
					type: 'paragraph',
					text: 'We use reasonable technical and organisational measures to protect personal information, including access controls, least-privilege permissions, encryption in transit, secure backups and regular review of our providers.',
				},
				{
					type: 'paragraph',
					text: 'No method of transmission or storage is completely secure. If a personal data breach affects you and notification is required by law, we will notify you and the relevant authority without undue delay.',
				},
			],
		},
		{
			id: 'your-rights',
			title: 'Your rights',
			blocks: [
				{
					type: 'paragraph',
					text: 'Depending on where you live, you may have the right to access, correct, delete or restrict the processing of your personal information, to object to processing, to receive a portable copy, and to withdraw consent.',
				},
				{
					type: 'paragraph',
					text: 'You may also have the right to opt out of marketing at any time and to lodge a complaint with your local data protection authority.',
				},
				{
					type: 'paragraph',
					text: `To exercise your rights, email us at ${LEGAL_CONTACT_EMAIL}. We may need to verify your identity. We will respond within the timeframe required by applicable law.`,
				},
			],
		},
		{
			id: 'children',
			title: 'Children',
			blocks: [
				{
					type: 'paragraph',
					text: 'Our website and services are not directed to children under 16, and we do not knowingly collect personal information from them. If you believe a child has provided us with personal information, contact us and we will delete it.',
				},
			],
		},
		{
			id: 'third-party-links',
			title: 'Third-party links',
			blocks: [
				{
					type: 'paragraph',
					text: 'Our website may link to third-party websites and services. We are not responsible for their privacy practices. Review their privacy policies before providing personal information.',
				},
			],
		},
		{
			id: 'changes-to-policy',
			title: 'Changes to this policy',
			blocks: [
				{
					type: 'paragraph',
					text: 'We may update this Privacy Policy from time to time. The current version will be posted on this page with a new effective date.',
				},
				{
					type: 'paragraph',
					text: 'If we make material changes, we will take reasonable steps to notify you, such as posting a notice on the website or emailing active clients. Changes apply from the date they are posted, unless stated otherwise.',
				},
			],
		},
	],
};
