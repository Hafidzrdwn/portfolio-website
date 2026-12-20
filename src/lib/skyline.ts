import type { ActivityDay } from './activity';

export const cell = 20;
export const block = cell - 4;
const unit = 11;
export const shift = { x: 12, y: 16 };
const depth = { x: shift.x * 0.8, y: shift.y * 0.8 };

export type Point = { x: number; y: number };

// A skyline view draws the weeks from firstWeek on, with the first week's Monday block at origin.
export type SkylineView = { origin: Point; firstWeek: number };

// <use> clones never match dark: selectors, but they inherit color-scheme, so light-dark() follows the theme.
const palette = {
	top: ['light-dark(#eceef1, #1d1d1d)', 'light-dark(#bbf7d0, #14532d)', 'light-dark(#86efac, #15803d)', 'light-dark(#4ade80, #22c55e)', 'light-dark(#22c55e, #86efac)'],
	front: ['light-dark(#e1e4e8, #171717)', 'light-dark(#9fe5b9, #0e3a20)', 'light-dark(#62d690, #105e2e)', 'light-dark(#2fbf63, #16a34a)', 'light-dark(#16a34a, #22c55e)'],
	side: ['light-dark(#d5d9de, #131313)', 'light-dark(#86d6a5, #0a2b18)', 'light-dark(#4bc27d, #0b4a25)', 'light-dark(#22a653, #11803c)', 'light-dark(#15803d, #16a34a)'],
};

const heightOf = (level: number) => (level ? level * unit : 2);
const path = (points: number[][]) => `M${points.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join(' L')} Z`;

export const blockLevels = [0, 1, 2, 3, 4].map((level) => {
	const h = heightOf(level);
	return {
		level,
		top: { d: path([[0, -h], [block, -h], [block - depth.x, depth.y - h], [-depth.x, depth.y - h]]), fill: palette.top[level] },
		front: { d: path([[-depth.x, depth.y - h], [block - depth.x, depth.y - h], [block - depth.x, depth.y], [-depth.x, depth.y]]), fill: palette.front[level] },
		side: { d: path([[block, -h], [block, 0], [block - depth.x, depth.y], [block - depth.x, depth.y - h]]), fill: palette.side[level] },
	};
});

export const anchor = ({ origin, firstWeek }: SkylineView, { week, weekday }: ActivityDay): Point => ({
	x: origin.x + (week - firstWeek) * cell - weekday * shift.x,
	y: origin.y + weekday * shift.y,
});

// Back rows paint first so the rows in front cover them.
export const drawOrder = (days: ActivityDay[]) => [...days].sort((a, b) => a.weekday - b.weekday || a.week - b.week);

// Where the peak marker meets the top face of the day's block.
export function peakPoint(view: SkylineView, day: ActivityDay): Point {
	const top = anchor(view, day);
	return { x: top.x + block / 2 - depth.x / 2, y: top.y - heightOf(day.level) + depth.y / 2 - 11 };
}

export function streakBracket({ origin, firstWeek }: SkylineView, from: ActivityDay, to: ActivityDay) {
	const left = origin.x + (from.week - firstWeek) * cell - shift.x;
	const right = origin.x + (to.week - firstWeek) * cell + block;
	return { left, right, mid: (left + right) / 2 };
}
