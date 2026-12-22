// Noise, falloff and colours of the footer's commit cells, ported from the design's commit-type shader.
export type Point = { x: number; y: number };

export const shades = 24;

export const random = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 3 * 17) * 43758.5453;
	return x - Math.floor(x);
};
export const near = (from: number, to: number, distance: number) => {
	const t = Math.min(Math.max((distance - from) / (to - from), 0), 1);
	return 1 - t * t * (3 - 2 * t);
};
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
