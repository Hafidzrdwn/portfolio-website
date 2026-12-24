import type { ActivityDay } from './activity';

const cell = 20;
const block = cell - 4;
const unit = 11;
const shift = { x: 12, y: 16 };
const depth = { x: shift.x * 0.8, y: shift.y * 0.8 };
// How far below its anchor a block touches the ground.
export const blockFoot = depth.y;

type Point = { x: number; y: number };

// The first week's Monday block stands at origin, everything else is placed from the top of the stage.
export type SkylineLayout = {
	stage: { width: number; height: number };
	origin: Point;
	months: Point;
	bracketTop: number;
	// The streak label has the highest line for itself, so the flag below never touches it.
	streakTop: number;
	flag: { top: number; lineTop: number };
};

export const yearLayout: SkylineLayout = {
	stage: { width: 1200, height: 304 },
	origin: { x: 136, y: 144 },
	months: { x: -78, y: 268 },
	bracketTop: 99,
	streakTop: 12,
	flag: { top: 52, lineTop: 70 },
};

export const quarterLayout: SkylineLayout = {
	stage: { width: 350, height: 284 },
	origin: { x: 82, y: 136 },
	months: { x: -76, y: 258 },
	bracketTop: 93,
	streakTop: 13,
	flag: { top: 53, lineTop: 70 },
};

export type SkylineView = { origin: Point; firstWeek: number };

// <use> clones never match dark: selectors, but they inherit color-scheme, so light-dark() follows the theme.
const palette = {
	top: ['light-dark(#eceef1, #1d1d1d)', 'light-dark(#bbf7d0, #14532d)', 'light-dark(#86efac, #15803d)', 'light-dark(#4ade80, #22c55e)', 'light-dark(#22c55e, #86efac)'],
	front: ['light-dark(#e1e4e8, #171717)', 'light-dark(#9fe5b9, #0e3a20)', 'light-dark(#62d690, #105e2e)', 'light-dark(#2fbf63, #16a34a)', 'light-dark(#16a34a, #22c55e)'],
	side: ['light-dark(#d5d9de, #131313)', 'light-dark(#86d6a5, #0a2b18)', 'light-dark(#4bc27d, #0b4a25)', 'light-dark(#22a653, #11803c)', 'light-dark(#15803d, #16a34a)'],
};

const floorHeight = 2;
const heightOf = (level: number) => (level ? level * unit : floorHeight);
const path = (points: number[][]) => `M${points.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join(' L')} Z`;

const topFace = ({ x, y }: Point) => [[x, y], [x + block, y], [x + block - depth.x, y + depth.y], [x - depth.x, y + depth.y]];

export const blockLevels = [1, 2, 3, 4].map((level) => {
	const h = heightOf(level);
	return {
		level,
		top: { d: path(topFace({ x: 0, y: -h })), fill: palette.top[level] },
		front: { d: path([[-depth.x, depth.y - h], [block - depth.x, depth.y - h], [block - depth.x, depth.y], [-depth.x, depth.y]]), fill: palette.front[level] },
		side: { d: path([[block, -h], [block, 0], [block - depth.x, depth.y], [block - depth.x, depth.y - h]]), fill: palette.side[level] },
	};
});

export const anchor = ({ origin, firstWeek }: SkylineView, { week, weekday }: ActivityDay): Point => ({
	x: origin.x + (week - firstWeek) * cell - weekday * shift.x,
	y: origin.y + weekday * shift.y,
});

// The empty ground under the blocks, one path for the whole view.
export const ground = {
	fill: palette.top[0],
	path: (view: SkylineView, days: ActivityDay[]) =>
		days.map((day) => anchor(view, day)).map(({ x, y }) => path(topFace({ x, y: y - floorHeight }))).join(''),
};

// Back rows paint first so the rows in front cover them.
export const drawOrder = (days: ActivityDay[]) => [...days].sort((a, b) => a.weekday - b.weekday || a.week - b.week);

// Where the flag meets the top face of the day's block.
export function flagPoint(view: SkylineView, day: ActivityDay): Point {
	const top = anchor(view, day);
	return { x: top.x + block / 2 - depth.x / 2, y: top.y - heightOf(day.level) + depth.y / 2 - 11 };
}

// The frontmost day under a point of the stage. A block covers the point when moving down by at most its height lands on its cell.
export function dayAt(view: SkylineView, days: ActivityDay[], { x, y }: Point) {
	const slope = shift.x / shift.y;
	return drawOrder(days).findLast((day) => {
		const corner = anchor(view, day);
		const [right, down] = [x - corner.x, y - corner.y];
		const nearest = Math.max(0, down, -right / slope);
		const farthest = Math.min(shift.y, down + heightOf(day.level), (cell - right) / slope);
		return nearest <= farthest;
	});
}

// Far enough left to stay clear of tall blocks in the rows in front.
export const weekdayLabel = ({ origin }: SkylineView, weekday: number): Point => ({ x: origin.x - weekday * shift.x - 74, y: origin.y + weekday * shift.y + 2 });
export const monthLabelX = ({ origin, months }: SkylineLayout, firstWeek: number, { week }: ActivityDay) => origin.x + months.x + (week - firstWeek) * cell;

export function streakBracket({ origin, firstWeek }: SkylineView, from: ActivityDay, to: ActivityDay) {
	const left = origin.x + (from.week - firstWeek) * cell - shift.x;
	const right = origin.x + (to.week - firstWeek) * cell + block;
	return { left, right, mid: (left + right) / 2 };
}
