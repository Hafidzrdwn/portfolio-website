import { toggleMark } from 'prosemirror-commands';
import type { MarkType, NodeType } from 'prosemirror-model';
import { liftListItem, wrapInList } from 'prosemirror-schema-list';
import type { Command, EditorState } from 'prosemirror-state';
import { marks, nodes } from './schema';

export type Tool = 'bold' | 'italic' | 'bullets' | 'numbers';
export type Active = Record<Tool, boolean>;

const isMarked = ({ selection: { empty, $from, from, to }, storedMarks, doc }: EditorState, type: MarkType) =>
	empty ? !!type.isInSet(storedMarks ?? $from.marks()) : doc.rangeHasMark(from, to, type);
const listAround = ({ selection: { $from } }: EditorState) => ($from.depth >= 3 ? { type: $from.node(-2).type, start: $from.before(-2) } : undefined);

export const activeTools = (state: EditorState): Active => ({
	bold: isMarked(state, marks.bold),
	italic: isMarked(state, marks.italic),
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

export const tools: Record<Tool, Command> = { bold: toggleMark(marks.bold), italic: toggleMark(marks.italic), bullets: toggleList(nodes.bullets), numbers: toggleList(nodes.numbers) };
