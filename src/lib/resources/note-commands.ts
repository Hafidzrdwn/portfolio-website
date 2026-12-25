import { setBlockType } from 'prosemirror-commands';
import type { Node, NodeType } from 'prosemirror-model';
import { TextSelection, type Command, type EditorState } from 'prosemirror-state';
import { activeTools, tools, type Active, type Tool } from '@/lib/rich-text/commands';
import { noteSchema, putBlock } from './note-format';
import { safeLink } from './safe-link';

const { nodes, marks } = noteSchema;
export type NoteTool = Tool | 'link' | 'heading' | 'code' | 'divider' | 'image';

export const activeNoteTools = (state: EditorState): Active<Exclude<NoteTool, 'divider' | 'image'>> => ({
	...activeTools(state),
	link: !!addressAt(state),
	heading: state.selection.$from.parent.type === nodes.heading,
	code: state.selection.$from.parent.type === nodes.code,
});

const toggleBlock = (type: NodeType): Command => (state, dispatch) => setBlockType(state.selection.$from.parent.type === type ? nodes.paragraph : type)(state, dispatch);

export const insert = (node: Node): Command => (state, dispatch) => {
	const { from, to } = state.selection;
	dispatch?.(putBlock(state.tr, from, to, node).scrollIntoView());
	return true;
};

export const noteTools: Record<Exclude<NoteTool, 'link' | 'image'>, Command> = { ...tools, heading: toggleBlock(nodes.heading), code: toggleBlock(nodes.code), divider: insert(nodes.divider.create()) };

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
	if (!state.selection.$from.parent.type.allowsMarkType(marks.link)) return false;
	const { from, to } = linkRange(state);
	const mark = marks.link.create({ href });
	const { tr } = state;
	if (from === to) {
		tr.insert(from, noteSchema.text(href, [mark]));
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

/** Pasting nothing but an address links the selected words. */
export const linkOfPaste = (event: ClipboardEvent) => {
	const pasted = event.clipboardData?.getData('text/plain').trim() ?? '';
	return /^https:\/\/\S+$/.test(pasted) ? safeLink(pasted) : undefined;
};
