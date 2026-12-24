export type Part = { text: string } | { key: string };

export function splitTemplate(template: string): Part[] {
	return template
		.split(/\{(\w+)\}/)
		.map((piece, index) => (index % 2 ? { key: piece } : { text: piece }))
		.filter((part) => !('text' in part) || part.text !== '');
}
