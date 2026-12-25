import { Schema, type Mark, type Node } from 'prosemirror-model';
import { safeLink, type Block, type Run } from './blocks';

function hrefOf(link: HTMLElement) {
	const href = safeLink(link.getAttribute('href') ?? '');
	return href ? { href } : undefined;
}

/** Whatever is pasted, only these parts survive. */
export const schema = new Schema({
	nodes: {
		doc: { content: 'block+' },
		paragraph: { content: 'text*', group: 'block', parseDOM: [{ tag: 'p' }], toDOM: () => ['p', 0] },
		bullets: { content: 'item+', group: 'block', parseDOM: [{ tag: 'ul' }], toDOM: () => ['ul', 0] },
		numbers: { content: 'item+', group: 'block', parseDOM: [{ tag: 'ol' }], toDOM: () => ['ol', 0] },
		item: { content: 'paragraph', defining: true, parseDOM: [{ tag: 'li' }], toDOM: () => ['li', 0] },
		text: {},
	},
	marks: {
		link: {
			attrs: { href: {} },
			inclusive: false,
			parseDOM: [{ tag: 'a[href]', getAttrs: (link) => hrefOf(link) ?? false }],
			toDOM: ({ attrs }) => ['a', { href: attrs.href }, 0],
		},
		bold: { parseDOM: [{ tag: 'strong' }, { tag: 'b' }], toDOM: () => ['strong', 0] },
		italic: { parseDOM: [{ tag: 'em' }, { tag: 'i' }], toDOM: () => ['em', 0] },
	},
});
export const { nodes, marks } = schema;

function marksOf({ bold, italic, link }: Run): Mark[] {
	const href = link && safeLink(link);
	return [...(href ? [marks.link.create({ href })] : []), ...(bold ? [marks.bold.create()] : []), ...(italic ? [marks.italic.create()] : [])];
}
const paragraphOf = (runs: Run[]) => nodes.paragraph.create(null, runs.map((run) => schema.text(run.text, marksOf(run))));

export function docOf(blocks: Block[]): Node {
	const content = blocks.map(({ kind, items }) => (kind === 'paragraph' ? paragraphOf(items[0]) : nodes[kind].create(null, items.map((runs) => nodes.item.create(null, paragraphOf(runs))))));
	return nodes.doc.create(null, content.length ? content : paragraphOf([]));
}

function runsOf(paragraph: Node): Run[] {
	return paragraph.children.map(({ text, marks: found }) => {
		const link = marks.link.isInSet(found)?.attrs.href as string | undefined;
		return { text: text!, ...(marks.bold.isInSet(found) && { bold: true }), ...(marks.italic.isInSet(found) && { italic: true }), ...(link && { link }) };
	});
}

/** Empty lines and empty items are left out. */
export const blocksOfDoc = (doc: Node): Block[] =>
	doc.children
		.map((block) => ({ kind: block.type.name as Block['kind'], items: (block.type === nodes.paragraph ? [block] : block.children.map(({ firstChild }) => firstChild!)).map(runsOf).filter((runs) => runs.length) }))
		.filter(({ items }) => items.length);
