import { computed, reactive, ref } from 'vue';

export type WindowId = 'finder' | 'app' | 'terminal' | 'readme' | 'help';

export interface WindowState {
	shown: 'open' | 'minimized' | 'closed';
	// Where the window comes from and goes to: its dock icon, or its own place on the desk.
	via: 'dock' | 'desk';
	filled: boolean;
	x: number;
	y: number;
}

const placed = (shown: WindowState['shown']): WindowState => ({ shown, via: 'desk', filled: false, x: 0, y: 0 });
const tidyDesk = (): Record<WindowId, WindowState> => ({
	finder: placed('open'),
	app: placed('open'),
	terminal: placed('open'),
	readme: placed('closed'),
	help: placed('closed'),
});

export function createDesk() {
	const windows = reactive(tidyDesk());
	// From the back to the front.
	const order = ref<WindowId[]>(['help', 'readme', 'terminal', 'app', 'finder']);
	const isOpen = (id: WindowId) => windows[id].shown === 'open';
	const front = computed(() => order.value.findLast(isOpen));

	function raise(id: WindowId) {
		if (order.value.at(-1) !== id) order.value = [...order.value.filter((other) => other !== id), id];
	}

	function open(id: WindowId) {
		const state = windows[id];
		if (state.shown === 'closed') Object.assign(state, placed('closed'));
		else if (state.shown === 'minimized') state.via = 'dock';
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

	function tidy() {
		for (const [id, state] of Object.entries(tidyDesk())) Object.assign(windows[id as WindowId], state);
	}

	return { windows, order, front, raise, open, close, minimize, toggle, tidy };
}

export type Desk = ReturnType<typeof createDesk>;
