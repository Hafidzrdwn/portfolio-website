export type Run = { text: string; bold?: boolean; italic?: boolean; link?: string };
export type Block = { kind: 'paragraph' | 'bullets' | 'numbers'; items: Run[][] };

export const blocksOf = (text: string | null): Block[] =>
	(text ?? '')
		.split('\n')
		.filter((line) => line.trim())
		.map((line) => ({ kind: 'paragraph', items: [[{ text: line }]] }));

const marker = { paragraph: () => '', bullets: () => '• ', numbers: (index: number) => `${index + 1}. ` };

export const plainText = (blocks: Block[]) =>
	blocks
		.flatMap(({ kind, items }) => items.map((runs, index) => marker[kind](index) + runs.map(({ text }) => text).join('')))
		.join('\n')
		.trim();

export const blocksKey = (blocks: Block[]) => JSON.stringify(blocks.map(({ kind, items }) => [kind, items.map((runs) => runs.map(({ text, bold, italic }) => [text, !!bold, !!italic]))]));
