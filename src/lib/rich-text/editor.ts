import 'prosemirror-view/style/prosemirror.css';
import { baseKeymap, chainCommands } from 'prosemirror-commands';
import { history, redo, undo } from 'prosemirror-history';
import { inputRules, undoInputRule, wrappingInputRule } from 'prosemirror-inputrules';
import { keymap } from 'prosemirror-keymap';
import { liftListItem, splitListItem } from 'prosemirror-schema-list';
import { EditorState, Selection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import type { Block } from './blocks';
import { activeTools, tools, type Active } from './commands';
import { docOf, nodes } from './schema';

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

const rules = inputRules({ rules: [wrappingInputRule(/^\s*[-*•]\s$/, nodes.bullets), wrappingInputRule(/^\s*1\.\s$/, nodes.numbers)] });
const plugins = [rules, history(), keymap(keys), keymap(baseKeymap)];

/** The cursor starts at the end, where the writing goes on. */
export function stateOf(blocks: Block[]) {
	const doc = docOf(blocks);
	return EditorState.create({ doc, selection: Selection.atEnd(doc), plugins });
}

export function createEditor(place: HTMLElement, blocks: Block[], attributes: Record<string, string>, onChange: (view: EditorView, active: Active, isEdited: boolean) => void) {
	const view = new EditorView({ mount: place }, {
		state: stateOf(blocks),
		attributes,
		dispatchTransaction(transaction) {
			view.updateState(view.state.apply(transaction));
			onChange(view, activeTools(view.state), transaction.docChanged);
		},
	});
	return view;
}
