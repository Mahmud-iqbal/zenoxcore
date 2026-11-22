/**
 * Strip obvious personal details before persisting visitor questions. The chat
 * dashboard promises that no names, emails or phone numbers are stored, but a
 * visitor can type any of those into the question box. This is best-effort
 * redaction, not a guarantee — IP addresses are never logged in the first place.
 */
export function redactPii(text: string): string {
	return text
		.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]')
		.replace(/\+?\d[\d\s().-]{7,}\d/g, (match) =>
			(match.match(/\d/g)?.length ?? 0) >= 9 ? '[phone]' : match,
		);
}
