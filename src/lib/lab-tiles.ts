import type { WindowId, WindowState } from './lab-desk';
import type { Edge } from './lab-window-rect';

// The tiles stand in one frame: finder over terminal on the left, the opened project on the right.
export const tiles = ['finder', 'terminal', 'app'] as const;
export type TileId = (typeof tiles)[number];
export const isTile = (id: WindowId): id is TileId => (tiles as readonly WindowId[]).includes(id);

// How wide the left column is, and how tall the terminal in it.
export interface Split {
	column: number;
	terminal: number;
}

export const defaultSplit: Split = { column: 620, terminal: 176 };
export const gap = { column: 20, row: 16 };
export const frame = { top: 54, width: 1376, tallest: 672, aroundHeight: 176 };

const frameLeft = `50% - ${frame.width / 2}px`;
// Shorter screens get a shorter frame, so the tiles always end above the dock.
const frameHeight = `min(${frame.tallest}px, 100% - ${frame.aroundHeight}px)`;
const terminalHeight = ({ terminal }: Split) => `min(${terminal}px, ${frameHeight} * 0.6)`;

export type OpenTiles = Record<TileId, boolean>;
export const allTiles: OpenTiles = { finder: true, terminal: true, app: true };
export const openTiles = (windows: Record<WindowId, WindowState>): OpenTiles => ({
	finder: windows.finder.shown === 'open',
	terminal: windows.terminal.shown === 'open',
	app: windows.app.shown === 'open',
});

const box = (left: number, width: number, top: string, height: string) => ({ left: `calc(${frameLeft} + ${left}px)`, width: `${width}px`, top: `calc(${top})`, height: `calc(${height})` });

// A tile takes over the room of the ones that are away. A closing tile keeps its own place until it is gone.
export function tileStyle(id: TileId, open: OpenTiles, split: Split) {
	const on = { ...open, [id]: true };
	const top = `${frame.top}px`;
	if (id === 'app') {
		const left = on.finder || on.terminal ? split.column + gap.column : 0;
		return box(left, frame.width - left, top, frameHeight);
	}
	const width = on.app ? split.column : frame.width;
	if (!on.finder || !on.terminal) return box(0, width, top, frameHeight);
	if (id === 'terminal') return box(0, width, `${top} + ${frameHeight} - ${terminalHeight(split)}`, terminalHeight(split));
	return box(0, width, top, `${frameHeight} - ${terminalHeight(split)} - ${gap.row}px`);
}

// The strips between two tiles.
export function gutterStyle(axis: keyof typeof gap, open: OpenTiles, split: Split) {
	if (axis === 'column') return box(split.column, gap.column, `${frame.top}px`, frameHeight);
	return box(0, open.app ? split.column : frame.width, `${frame.top}px + ${frameHeight} - ${terminalHeight(split)} - ${gap.row}px`, `${gap.row}px`);
}

// The sides where a tile meets another one. Those are moved by the strip in between, not by the window.
export function sharedSides(id: TileId, { finder, terminal, app }: OpenTiles): Edge[] {
	if (id === 'app') return finder || terminal ? ['w'] : [];
	const below: Edge[] = id === 'finder' && terminal ? ['s'] : [];
	const above: Edge[] = id === 'terminal' && finder ? ['n'] : [];
	return [...below, ...above, ...(app ? (['e'] as const) : [])];
}
