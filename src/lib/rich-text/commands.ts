import { toggleMark } from 'prosemirror-commands';
import type { MarkType, NodeType } from 'prosemirror-model';
import { liftListItem, wrapInList } from 'prosemirror-schema-list';
import { TextSelection, type Command, type EditorState } from 'prosemirror-state';
import { marks, nodes, schema } from './schema';

export type Tool = 'bold' | 'italic' | 'link' | 'bullets' | 'numbers';
export type Active = Record<Tool, boolean>;

const isMarked = ({ selection: { empty, $from, from, to }, storedMarks, doc }: EditorState, type: MarkType) =>
	empty ? !!type.isInSet(storedMarks ?? $from.marks()) : doc.rangeHasMark(from, to, type);
const listAround = ({ selection: { $from } }: EditorState) => ($from.depth >= 3 ? { type: $from.node(-2).type, start: $from.before(-2) } : undefined);

export const activeTools = (state: EditorState): Active => ({
	bold: isMarked(state, marks.bold),
	italic: isMarked(state, marks.italic),
	link: isMarked(state, marks.link),
	bullets: listAround(state)?.type === nodes.bullets,
	numbers: listAround(state)?.type === nodes.numbers,
});

const toggleList = (type: NodeType): Command => (state, dispatch) => {
	const list = listAround(state);
	if (!list) return wrapInList(type)(state, dispatch);
	if (list.type === type) return liftListItem(nodes.item)(state, dispatch);
	dispatch?.(state.tr.setNodeMarkup(list.start, type));
	return true;
};

export const tools = { bold: toggleMark(marks.bold), italic: toggleMark(marks.italic), bullets: toggleList(nodes.bullets), numbers: toggleList(nodes.numbers) };

/** The selection, or the whole link when the cursor stands in one. */
function linkRange({ selection: { empty, from, to, $from } }: EditorState) {
	const mark = marks.link.isInSet($from.marks());
	if (!empty || !mark) return { from, to, address: '' };
	const isSame = (index: number) => !!$from.parent.maybeChild(index) && mark.isInSet($from.parent.child(index).marks);
	let first = $from.index() - (isSame($from.index()) ? 0 : 1);
	let last = first;
	while (first > 0 && isSame(first - 1)) first--;
	while (isSame(last + 1)) last++;
	return { from: $from.posAtIndex(first), to: $from.posAtIndex(last + 1), address: mark.attrs.href as string };
}
export const addressAt = (state: EditorState) => linkRange(state).address;

/** Links the selected words. Without a selection the address itself becomes the text. */
export const setLink = (href: string): Command => (state, dispatch) => {
	const { from, to } = linkRange(state);
	const mark = marks.link.create({ href });
	const { tr } = state;
	if (from === to) {
		tr.insert(from, schema.text(href, [mark]));
		tr.setSelection(TextSelection.create(tr.doc, from + href.length));
	} else tr.removeMark(from, to, marks.link).addMark(from, to, mark);
	dispatch?.(tr.removeStoredMark(marks.link).scrollIntoView());
	return true;
};

export const removeLink: Command = (state, dispatch) => {
	const { from, to } = linkRange(state);
	dispatch?.(state.tr.removeMark(from, to, marks.link));
	return true;
};
