import type { WindowId } from './lab-desk';

export interface Rect {
	left: number;
	top: number;
	width: number;
	height: number;
}

type Area = { width: number; height: number };
export type Edge = 'n' | 'e' | 's' | 'w' | 'ne' | 'se' | 'sw' | 'nw';

// Room that keeps the title bar in reach: the menu bar above, the dock below, and a grip at either side.
const menuBar = 38;
const dockRoom = 150;
const grip = 160;

// The smallest size at which a window still reads well.
export const smallest: Record<WindowId, Area> = {
	finder: { width: 560, height: 260 },
	app: { width: 440, height: 280 },
	terminal: { width: 440, height: 130 },
	readme: { width: 360, height: 220 },
	help: { width: 420, height: 220 },
};

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
export const windowKey = (id: WindowId) => `lab-window-${id}`;

export function measure(id: WindowId): Rect {
	const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = document.getElementById(windowKey(id))!;
	return { left: offsetLeft, top: offsetTop, width: offsetWidth, height: offsetHeight };
}

export const movedBy = (from: Rect, x: number, y: number, area: Area): Rect => ({
	...from,
	left: clamp(from.left + x, grip - from.width, area.width - grip),
	top: clamp(from.top + y, menuBar, area.height - dockRoom),
});

// Pulls one side or corner, the opposite one stays put.
export function pulledBy(from: Rect, edge: Edge, x: number, y: number, area: Area, min: Area): Rect {
	const right = from.left + from.width;
	const bottom = from.top + from.height;
	const rect = { ...from };
	if (edge.includes('e')) rect.width = clamp(from.width + x, min.width, area.width - from.left);
	if (edge.includes('s')) rect.height = clamp(from.height + y, min.height, area.height - from.top);
	if (edge.includes('w')) rect.width = clamp(from.width - x, min.width, right);
	if (edge.includes('n')) rect.height = clamp(from.height - y, min.height, bottom - menuBar);
	if (edge.includes('w')) rect.left = right - rect.width;
	if (edge.includes('n')) rect.top = bottom - rect.height;
	return rect;
}

// A smaller screen pushes free windows back into reach.
export const rectStyle = ({ left, top, width, height }: Rect) => ({
	left: `min(${left}px, 100% - ${grip}px)`,
	top: `min(${top}px, 100% - ${dockRoom}px)`,
	width: `${width}px`,
	height: `${height}px`,
	maxHeight: 'none',
});

export const filledStyle = { left: '16px', top: '54px', width: 'calc(100% - 32px)', height: 'calc(100% - 176px)', maxHeight: 'none' };
