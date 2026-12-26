const linkShape = /^https:\/\/([a-z0-9-]+\.)+[a-z][a-z0-9-]*[a-z0-9](:\d{1,5})?([/?#][!-~]*)?$/i;
const maxLength = 500;

export function safeLink(input: string): string | undefined {
	const typed = input.trim();
	const address = typed.includes(':') ? typed : `https://${typed}`;
	if (!URL.canParse(address)) return;
	const { href } = new URL(address);
	return href.length <= maxLength && linkShape.test(href) && !/["<>\\`]/.test(href) ? href : undefined;
}
