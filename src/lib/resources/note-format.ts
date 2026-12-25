import { InputRule, textblockTypeInputRule } from 'prosemirror-inputrules';
import { Schema, type Node } from 'prosemirror-model';
import { Plugin, Selection, type Transaction } from 'prosemirror-state';
import type { Block } from '@/lib/rich-text/blocks';
import { pluginsOf, type Format } from '@/lib/rich-text/editor';
import { docOf, linesOf, nodeOf, textMarks, textNodes } from '@/lib/rich-text/schema';
import { noteLook } from './note-look';
import type { NoteBlock } from './resources';
import { safeLink } from './safe-link';

export const noteSchema = new Schema({
	nodes: {
		...textNodes,
		heading: { content: 'text*', marks: '', group: 'block', defining: true, parseDOM: [1, 2, 3, 4].map((level) => ({ tag: `h${level}` })), toDOM: () => ['h2', { class: noteLook.heading }, 0] },
		divider: { group: 'block', parseDOM: [{ tag: 'hr' }], toDOM: () => ['hr', { class: noteLook.divider }] },
		code: { content: 'text*', marks: '', group: 'block', code: true, defining: true, parseDOM: [{ tag: 'pre', preserveWhitespace: 'full' }], toDOM: () => ['pre', { class: `${noteLook.codeBox} ${noteLook.code}`, spellcheck: 'false' }, ['code', 0]] },
		// Drawn by note-image.ts. A pasted picture has no id and is left out.
		image: { attrs: { id: {}, caption: { default: '' } }, group: 'block', toDOM: () => ['figure'] },
	},
	marks: {
		link: {
			attrs: { href: {} },
			inclusive: false,
			parseDOM: [
				{
					tag: 'a[href]',
					getAttrs(link) {
						const href = safeLink(link.getAttribute('href') ?? '');
						return href ? { href } : false;
					},
				},
			],
			toDOM: ({ attrs }) => ['a', { href: attrs.href, class: noteLook.link }, 0],
		},
		...textMarks,
	},
});
const { nodes, marks } = noteSchema;

function noteNodeOf(block: NoteBlock): Node {
	if (block.kind === 'divider') return nodes.divider.create();
	if (block.kind === 'code') return nodes.code.create(null, noteSchema.text(block.text));
	if (block.kind === 'image') return nodes.image.create({ id: block.id, caption: block.caption });
	return nodeOf(noteSchema, block);
}

function noteBlockOf(node: Node): NoteBlock | [] {
	if (node.type === nodes.divider) return { kind: 'divider' };
	if (node.type === nodes.code) return node.textContent.trim() ? { kind: 'code', text: node.textContent } : [];
	if (node.type === nodes.image) return { kind: 'image', id: node.attrs.id, caption: node.attrs.caption };
	const items = linesOf(node);
	return items.length ? { kind: node.type.name as Block['kind'] | 'heading', items } : [];
}

/** Puts a divider or an image in place of a range, with the cursor on the line after it. */
export function putBlock(tr: Transaction, from: number, to: number, block: Node) {
	tr.replaceRangeWith(from, to, block);
	let end = from;
	tr.mapping.maps[0].forEach((_, __, ___, newEnd) => (end = newEnd));
	if (end === tr.doc.content.size) tr.insert(end, nodes.paragraph.create());
	return tr.setSelection(Selection.near(tr.doc.resolve(end)));
}

/** An address turns into a link once a space follows it. */
const linkRule = new InputRule(/(https:\/\/\S+)\s$/, (state, [typed, address], start, end) => {
	const href = safeLink(address);
	if (!href) return null;
	return state.tr.insertText(typed.slice(address.length), end).addMark(start, start + address.length, marks.link.create({ href })).removeStoredMark(marks.link);
});
const dividerRule = new InputRule(/^---$/, ({ doc, tr }, _, start, end) => {
	const line = doc.resolve(start);
	return line.depth === 1 && end === line.end() ? putBlock(tr, line.before(), line.after(), nodes.divider.create()) : null;
});

/** Keeps a line to write on after a block the cursor cannot leave. */
const lastLine = new Plugin({
	appendTransaction: (_, __, { doc, tr }) => ([nodes.divider, nodes.code, nodes.image].includes(doc.lastChild!.type) ? tr.insert(doc.content.size, nodes.paragraph.create()) : null),
});

export const noteFormat: Format<NoteBlock> = {
	plugins: [...pluginsOf(noteSchema, [linkRule, dividerRule, textblockTypeInputRule(/^##?\s$/, nodes.heading), textblockTypeInputRule(/^```$/, nodes.code)]), lastLine],
	docOf: (blocks) => docOf(noteSchema, blocks.map(noteNodeOf)),
	blocksOf: (doc) => doc.children.flatMap(noteBlockOf),
};
