import { computed, reactive, ref } from 'vue';
import { defaultSplit, isTile, tiles, type Split, type TileId } from './lab-tiles';
import { measure, type Rect } from './lab-window-rect';

export type WindowId = TileId | 'readme' | 'help';
// Tiled windows share the desk and fill the space another one leaves. Free ones stay where the reader puts them.
export type DeskMode = 'tiled' | 'free';

export interface WindowState {
	shown: 'open' | 'minimized' | 'closed';
	// Where the window comes from and goes to: its dock icon, or its own place on the desk.
	via: 'dock' | 'desk';
	filled: boolean;
	// Set once the reader has moved or resized the window.
	rect?: Rect;
}

const placed = (shown: WindowState['shown']): WindowState => ({ shown, via: 'desk', filled: false, rect: undefined });
const tidyDesk = (): Record<WindowId, WindowState> => ({
	finder: placed('open'),
	app: placed('open'),
	terminal: placed('open'),
	readme: placed('closed'),
	help: placed('closed'),
});

export function createDesk() {
	const windows = reactive(tidyDesk());
	const mode = ref<DeskMode>('tiled');
	const split = reactive<Split>({ ...defaultSplit });
	// While a hand holds the line between two windows, they follow it without easing.
	const sliding = ref(false);
	// From the back to the front.
	const order = ref<WindowId[]>(['help', 'readme', 'terminal', 'app', 'finder']);
	const isOpen = (id: WindowId) => windows[id].shown === 'open';
	const front = computed(() => order.value.findLast(isOpen));

	function raise(id: WindowId) {
		if (order.value.at(-1) !== id) order.value = [...order.value.filter((other) => other !== id), id];
	}

	function open(id: WindowId) {
		const state = windows[id];
		if (state.shown === 'open') return raise(id);
		// A closed project has no dock icon, it comes from Finder.
		const via = state.shown === 'closed' && id === 'app' ? 'desk' : 'dock';
		if (state.shown === 'closed') Object.assign(state, placed('closed'));
		state.via = via;
		state.shown = 'open';
		raise(id);
	}

	function close(id: WindowId) {
		Object.assign(windows[id], { shown: 'closed', via: 'desk' });
	}

	function minimize(id: WindowId) {
		Object.assign(windows[id], { shown: 'minimized', via: 'dock' });
	}

	// A click on a dock icon brings its window up, and a second click puts it away.
	function toggle(id: WindowId) {
		if (front.value === id) minimize(id);
		else open(id);
	}

	function setMode(next: DeskMode) {
		if (next === mode.value) return;
		for (const id of tiles) {
			if (next === 'tiled') windows[id].filled = false;
			// Set free, every window stays exactly where the tiles had it.
			else windows[id].rect = isOpen(id) ? measure(id) : undefined;
		}
		mode.value = next;
	}

	// Picks a window up to move or resize it, which takes it out of the tiles.
	function lift(id: WindowId) {
		if (isTile(id)) setMode('free');
		return (windows[id].rect ??= measure(id));
	}

	function tidy() {
		for (const [id, state] of Object.entries(tidyDesk())) Object.assign(windows[id as WindowId], state);
		Object.assign(split, defaultSplit);
		mode.value = 'tiled';
	}

	return { windows, mode, split, sliding, order, front, raise, open, close, minimize, toggle, setMode, lift, tidy };
}

export type Desk = ReturnType<typeof createDesk>;
