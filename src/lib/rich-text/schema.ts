import { Schema, type Mark, type Node } from 'prosemirror-model';
import type { Block, Run } from './blocks';

/** Whatever is pasted, only these parts survive. A link turns into its words. */
export const textNodes = {
	doc: { content: 'block+' },
	paragraph: { content: 'text*', group: 'block', parseDOM: [{ tag: 'p' }], toDOM: () => ['p', 0] as const },
	bullets: { content: 'item+', group: 'block', parseDOM: [{ tag: 'ul' }], toDOM: () => ['ul', 0] as const },
	numbers: { content: 'item+', group: 'block', parseDOM: [{ tag: 'ol' }], toDOM: () => ['ol', 0] as const },
	item: { content: 'paragraph', defining: true, parseDOM: [{ tag: 'li' }], toDOM: () => ['li', 0] as const },
	text: {},
};
export const textMarks = {
	bold: { parseDOM: [{ tag: 'strong' }, { tag: 'b' }], toDOM: () => ['strong', 0] as const },
	italic: { parseDOM: [{ tag: 'em' }, { tag: 'i' }], toDOM: () => ['em', 0] as const },
};
export const textSchema = new Schema({ nodes: textNodes, marks: textMarks });

function marksOf({ marks }: Schema, { bold, italic, link }: Run): Mark[] {
	return [...(link && marks.link ? [marks.link.create({ href: link })] : []), ...(bold ? [marks.bold.create()] : []), ...(italic ? [marks.italic.create()] : [])];
}
const lineOf = (schema: Schema, runs: Run[], kind = 'paragraph') => schema.nodes[kind].create(null, runs.map((run) => schema.text(run.text, marksOf(schema, run))));

/** One block of text as a node. A kind that is not a list is a single line. */
export function nodeOf(schema: Schema, { kind, items }: { kind: string; items: Run[][] }): Node {
	if (kind !== 'bullets' && kind !== 'numbers') return lineOf(schema, items[0], kind);
	return schema.nodes[kind].create(null, items.map((runs) => schema.nodes.item.create(null, lineOf(schema, runs))));
}

export const docOf = (schema: Schema, content: Node[]) => schema.nodes.doc.create(null, content.length ? content : lineOf(schema, []));

function runOf({ text, marks }: Node): Run {
	const found = Object.fromEntries(marks.map(({ type, attrs }) => [type.name, attrs]));
	return { text: text!, ...(found.bold && { bold: true }), ...(found.italic && { italic: true }), ...(found.link && { link: found.link.href as string }) };
}
/** Empty lines are left out. */
export const linesOf = (block: Node): Run[][] => (block.isTextblock ? [block] : block.children.map(({ firstChild }) => firstChild!)).map((line) => line.children.map(runOf)).filter((runs) => runs.length);

export const textBlocksOf = (doc: Node): Block[] => doc.children.map((block) => ({ kind: block.type.name as Block['kind'], items: linesOf(block) })).filter(({ items }) => items.length);
