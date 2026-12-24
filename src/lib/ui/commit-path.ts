interface Grid {
	step: number;
	cell: number;
	x: number;
	y: number;
}

/** One rounded cell as path data, so hundreds of cells of one colour are a single element. */
export function cellPath(x: number, y: number, size: number, radius = 2) {
	const side = size - 2 * radius;
	const corner = (dx: number, dy: number) => `a${radius} ${radius} 0 0 1 ${dx} ${dy}`;
	return `M${x + radius} ${y}h${side}${corner(radius, radius)}v${side}${corner(-radius, radius)}h${-side}${corner(-radius, -radius)}v${-side}${corner(radius, -radius)}z`;
}

/** Rows of commit levels, one character per cell, as one path per level. */
export function levelPaths(rows: string[], { step, cell, x, y }: Grid) {
	const paths = new Map<string, string>();
	rows.forEach((row, line) =>
		[...row].forEach((level, column) => paths.set(level, (paths.get(level) ?? '') + cellPath(column * step + x, line * step + y, cell))),
	);
	return [...paths].map(([level, d]) => ({ level, d }));
}
