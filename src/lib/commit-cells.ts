// Noise, falloff and colours of the footer's commit cells, ported from the design's commit-type shader.
export type Point = { x: number; y: number };
export type Cell = Point & { rarity: number; level: number; grain: number; heat: number };

export const shades = 24;

const random = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 3 * 17) * 43758.5453;
	return x - Math.floor(x);
};
export const near = (from: number, to: number, distance: number) => {
	const t = Math.min(Math.max((distance - from) / (to - from), 0), 1);
	return 1 - t * t * (3 - 2 * t);
};
const levelFrom = (noise: number) => noise * 0.75 + 0.25;

// Kept per band width, so a language switch shows the pattern the reader was looking at.
const grids = new Map<number, Cell[]>();

export function cellsOf(width: number, height: number, step: number) {
	const rows = Math.ceil(height / step);
	const cells =
		grids.get(width) ??
		Array.from({ length: Math.ceil(width / step) * rows }, (_, index) => {
			const [column, row] = [Math.floor(index / rows), index % rows];
			const seed = column * 1000 + row;
			return { x: (column + 0.5) * step, y: (row + 0.5) * step, rarity: random(seed), level: levelFrom(random(seed + 0.73)), grain: random(seed + 0.97), heat: 0 };
		});
	grids.set(width, cells);
	return cells;
}

export function reroll(cell: Cell) {
	cell.rarity = Math.random();
	cell.level = levelFrom(Math.random());
}

export function distanceToSegment({ x, y }: Point, from: Point, to: Point) {
	const [dx, dy] = [to.x - from.x, to.y - from.y];
	const t = Math.min(Math.max(((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy || 1), 0), 1);
	return Math.hypot(x - from.x - t * dx, y - from.y - t * dy);
}

export function readShades() {
	const style = getComputedStyle(document.documentElement);
	const channels = (name: string) => style.getPropertyValue(name).trim().match(/[\da-f]{2}/gi)!.map((hex) => parseInt(hex, 16));
	const [low, high] = [channels('--pf-watermark-low'), channels('--pf-watermark-high')];
	return Array.from({ length: shades + 1 }, (_, index) => `rgb(${low.map((channel, i) => Math.round(channel + ((high[i] - channel) * index) / shades)).join()})`);
}
