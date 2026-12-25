import 'prosemirror-view/style/prosemirror.css';
import { baseKeymap, chainCommands } from 'prosemirror-commands';
import { history, redo, undo } from 'prosemirror-history';
import { inputRules, undoInputRule, wrappingInputRule, type InputRule } from 'prosemirror-inputrules';
import { keymap } from 'prosemirror-keymap';
import type { Node, Schema } from 'prosemirror-model';
import { liftListItem, splitListItem } from 'prosemirror-schema-list';
import { EditorState, Selection, type Plugin } from 'prosemirror-state';
import { EditorView, type DirectEditorProps } from 'prosemirror-view';
import type { Block } from './blocks';
import { tools } from './commands';
import { docOf, nodeOf, textBlocksOf, textSchema } from './schema';

/** What an editor can write, and how its document becomes plain data and back. */
export type Format<Part> = { plugins: Plugin[]; docOf(blocks: Part[]): Node; blocksOf(doc: Node): Part[] };

export function pluginsOf({ nodes }: Schema, rules: InputRule[] = []) {
	const splitItem = splitListItem(nodes.item);
	const keys = {
		'Mod-b': tools.bold,
		'Mod-i': tools.italic,
		'Mod-z': undo,
		'Shift-Mod-z': redo,
		'Mod-y': redo,
		Enter: splitItem,
		'Shift-Enter': chainCommands(splitItem, baseKeymap.Enter),
		Backspace: undoInputRule,
		'Shift-Tab': liftListItem(nodes.item),
	};
	const lists = [wrappingInputRule(/^\s*[-*•]\s$/, nodes.bullets), wrappingInputRule(/^\s*1\.\s$/, nodes.numbers)];
	return [inputRules({ rules: [...rules, ...lists] }), history(), keymap(keys), keymap(baseKeymap)];
}

export const textFormat: Format<Block> = {
	plugins: pluginsOf(textSchema),
	docOf: (blocks) => docOf(textSchema, blocks.map((block) => nodeOf(textSchema, block))),
	blocksOf: textBlocksOf,
};

/** The cursor starts at the end, where the writing goes on. */
export function stateOf<Part>({ docOf, plugins }: Format<Part>, blocks: Part[]) {
	const doc = docOf(blocks);
	return EditorState.create({ doc, selection: Selection.atEnd(doc), plugins });
}

export function createEditor<Part>(place: HTMLElement, format: Format<Part>, blocks: Part[], props: Omit<DirectEditorProps, 'state' | 'dispatchTransaction'>, onChange: (view: EditorView, isEdited: boolean) => void) {
	const view = new EditorView({ mount: place }, {
		...props,
		state: stateOf(format, blocks),
		dispatchTransaction(transaction) {
			view.updateState(view.state.apply(transaction));
			onChange(view, transaction.docChanged);
		},
	});
	return view;
}
