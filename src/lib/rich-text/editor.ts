import 'prosemirror-view/style/prosemirror.css';
import { baseKeymap, chainCommands } from 'prosemirror-commands';
import { history, redo, undo } from 'prosemirror-history';
import { InputRule, inputRules, undoInputRule, wrappingInputRule } from 'prosemirror-inputrules';
import { keymap } from 'prosemirror-keymap';
import { liftListItem, splitListItem } from 'prosemirror-schema-list';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { safeLink, type Block } from './blocks';
import { activeTools, setLink, tools, type Active } from './commands';
import { docOf, marks, nodes } from './schema';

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

/** An address turns into a link once a space follows it. */
const linkRule = new InputRule(/(https:\/\/\S+)\s$/, (state, [typed, address], start, end) => {
	const href = safeLink(address);
	if (!href) return null;
	return state.tr.insertText(typed.slice(address.length), end).addMark(start, start + address.length, marks.link.create({ href })).removeStoredMark(marks.link);
});
const rules = inputRules({ rules: [linkRule, wrappingInputRule(/^\s*[-*•]\s$/, nodes.bullets), wrappingInputRule(/^\s*1\.\s$/, nodes.numbers)] });
const plugins = [rules, history(), keymap(keys), keymap(baseKeymap)];

export const stateOf = (blocks: Block[]) => EditorState.create({ doc: docOf(blocks), plugins });

export function createEditor(place: HTMLElement, blocks: Block[], attributes: Record<string, string>, onChange: (view: EditorView, active: Active, isEdited: boolean) => void) {
	const view = new EditorView({ mount: place }, {
		state: stateOf(blocks),
		attributes,
		handlePaste(view, event) {
			const pasted = event.clipboardData?.getData('text/plain').trim() ?? '';
			const href = /^https:\/\/\S+$/.test(pasted) ? safeLink(pasted) : undefined;
			return !!href && setLink(href)(view.state, view.dispatch);
		},
		dispatchTransaction(transaction) {
			view.updateState(view.state.apply(transaction));
			onChange(view, activeTools(view.state), transaction.docChanged);
		},
	});
	return view;
}
