/** Formatted text as plain data. It never becomes an HTML string, so a message cannot bring its own markup. The database checks the same shape again. */
export type Run = { text: string; bold?: boolean; italic?: boolean; link?: string };
export type Block = { kind: 'paragraph' | 'bullets' | 'numbers'; items: Run[][] };

const linkShape = /^https:\/\/([a-z0-9-]+\.)+[a-z][a-z0-9-]*[a-z0-9](:\d{1,5})?([/?#][!-~]*)?$/i;
const maxLinkLength = 500;

/** The full https address, or undefined for anything else. An address without a scheme gets https. */
export function safeLink(input: string): string | undefined {
	const typed = input.trim();
	const address = typed.includes(':') ? typed : `https://${typed}`;
	if (!URL.canParse(address)) return;
	const { href } = new URL(address);
	return href.length <= maxLinkLength && linkShape.test(href) && !/["<>\\`]/.test(href) ? href : undefined;
}

export const blocksOf = (text: string | null): Block[] =>
	(text ?? '')
		.split('\n')
		.filter((line) => line.trim())
		.map((line) => ({ kind: 'paragraph', items: [[{ text: line }]] }));

const marker = { paragraph: () => '', bullets: () => '• ', numbers: (index: number) => `${index + 1}. ` };

/** The words alone, the same way the database counts them. */
export const plainText = (blocks: Block[]) =>
	blocks
		.flatMap(({ kind, items }) => items.map((runs, index) => marker[kind](index) + runs.map(({ text }) => text).join('')))
		.join('\n')
		.trim();

/** Equal for equal texts, whatever order the database gives the fields. */
export const blocksKey = (blocks: Block[]) => JSON.stringify(blocks.map(({ kind, items }) => [kind, items.map((runs) => runs.map(({ text, bold, italic, link }) => [text, !!bold, !!italic, link ?? '']))]));
