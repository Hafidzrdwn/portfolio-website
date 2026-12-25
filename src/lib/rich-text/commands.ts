import { toggleMark } from 'prosemirror-commands';
import type { MarkType } from 'prosemirror-model';
import { liftListItem, wrapInList } from 'prosemirror-schema-list';
import type { Command, EditorState } from 'prosemirror-state';

export type Tool = 'bold' | 'italic' | 'bullets' | 'numbers';
export type Active<Name extends string = Tool> = Record<Name, boolean>;

const isMarked = ({ selection: { empty, $from, from, to }, storedMarks, doc }: EditorState, type: MarkType) =>
	empty ? !!type.isInSet(storedMarks ?? $from.marks()) : doc.rangeHasMark(from, to, type);

function listAround({ schema: { nodes }, selection: { $from } }: EditorState) {
	const list = $from.depth >= 3 ? $from.node(-2).type : undefined;
	return list === nodes.bullets || list === nodes.numbers ? { type: list, start: $from.before(-2) } : undefined;
}

export const activeTools = (state: EditorState): Active => ({
	bold: isMarked(state, state.schema.marks.bold),
	italic: isMarked(state, state.schema.marks.italic),
	bullets: listAround(state)?.type.name === 'bullets',
	numbers: listAround(state)?.type.name === 'numbers',
});

const toggle = (mark: 'bold' | 'italic'): Command => (state, dispatch) => toggleMark(state.schema.marks[mark])(state, dispatch);

const toggleList = (kind: 'bullets' | 'numbers'): Command => (state, dispatch) => {
	const { nodes } = state.schema;
	const list = listAround(state);
	if (!list) return wrapInList(nodes[kind])(state, dispatch);
	if (list.type === nodes[kind]) return liftListItem(nodes.item)(state, dispatch);
	dispatch?.(state.tr.setNodeMarkup(list.start, nodes[kind]));
	return true;
};

export const tools: Record<Tool, Command> = { bold: toggle('bold'), italic: toggle('italic'), bullets: toggleList('bullets'), numbers: toggleList('numbers') };
