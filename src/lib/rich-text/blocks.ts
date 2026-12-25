/** Formatted text as plain data. It never becomes an HTML string, so a message cannot bring its own markup. The database checks the same shape again. */
/** Only a resource has links. The database takes them out of a message. */
export type Run = { text: string; bold?: boolean; italic?: boolean; link?: string };
export type Block = { kind: 'paragraph' | 'bullets' | 'numbers'; items: Run[][] };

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
export const blocksKey = (blocks: Block[]) => JSON.stringify(blocks.map(({ kind, items }) => [kind, items.map((runs) => runs.map(({ text, bold, italic }) => [text, !!bold, !!italic]))]));
