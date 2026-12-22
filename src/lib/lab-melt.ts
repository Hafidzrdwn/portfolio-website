import { draw } from './lab-zoom-motion';

type Strand = { centre: number; width: number; length: number };

// The way home: the lab itself runs down the screen like wet paint and leaves strands behind. Its dripping edge is drawn once and only slides, reshaping it every frame made Firefox drop frames.
const meltMs = 1150;
// Lets go slowly, then gravity has it.
const meltCurve = 'cubic-bezier(0.45, 0.05, 0.75, 0.75)';

const pointGap = 6;
const strandGap = 105;
// The longest strand, as a share of the screen height.
const strandReach = 0.55;
// The green paint showing around the page, thicker on the tips than on the sides.
const rimSide = 7;
const rimTip = 16;
// The page sags slower than its edge runs, and stretches while it does.
const sag = 0.4;
const stretch = 1.35;

const between = (least: number, most: number) => least + Math.random() * (most - least);

function createStrands(longest: number): Strand[] {
	const count = Math.max(5, Math.round(innerWidth / strandGap));
	return Array.from({ length: count }, (_, index) => ({
		centre: ((index + between(0, 1)) / count) * innerWidth,
		width: between(0.25, 0.65) * strandGap,
		// Most stay short and a few hang on for long.
		length: between(0.3, 1) ** 2 * longest,
	}));
}

// Steep sides and a round tip read as a strand of paint, a sine would read as a wave.
function strandEdge(strands: Strand[], longest: number, side = 0, tip = 0) {
	return Array.from({ length: Math.ceil(innerWidth / pointGap) + 1 }, (_, index) => {
		const x = index * pointGap;
		const reach = Math.max(...strands.map(({ centre, width, length }) => length * Math.exp(-(Math.abs((x - centre) / (width - side)) ** 3))));
		return [x, Math.round(longest - reach + tip)];
	});
}

function pageShape(edge: number[][]) {
	const bottom = innerHeight * 3;
	return `polygon(${edge.map(([x, y]) => `${x}px ${y}px`).join(', ')}, ${innerWidth + pointGap}px ${bottom}px, 0px ${bottom}px)`;
}

// A picture instead of a second clip, which doubled the work per frame in Firefox.
function paintPicture(edge: number[][], height: number) {
	const theme = getComputedStyle(document.documentElement);
	const [light, deep] = ['--color-commit-4', '--color-success-strong'].map((name) => theme.getPropertyValue(name).trim());
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${height}"><linearGradient id="g" x2="0" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient><path fill="url(#g)" d="M${edge.map((point) => point.join(' ')).join('L')}V${height}H0Z"/></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function meltLab() {
	const longest = innerHeight * strandReach;
	const strands = createStrands(longest);
	const paint = paintPicture(strandEdge(strands, longest), Math.ceil(longest + rimTip));
	const page = pageShape(strandEdge(strands, longest, rimSide, rimTip));
	const [start, end] = [-longest - rimTip, innerHeight + 8];
	const timing = { duration: meltMs, easing: meltCurve };
	draw('group(lab-page)', { backgroundImage: [paint, paint] }, timing);
	draw('group(lab-page)', { transform: [`translateY(${start}px)`, `translateY(${end}px)`] }, timing);
	draw('image-pair(lab-page)', { clipPath: [page, page] }, timing);
	// Moves against the edge it sits in, which leaves the page itself sagging down at its own pace.
	draw('old(lab-page)', { transform: [`translateY(${-start}px) scaleY(1)`, `translateY(${innerHeight * sag - end}px) scaleY(${stretch})`] }, timing);
	// The home page waits in the shade of the lab.
	draw('new(root)', { opacity: [0.45, 1] }, { ...timing, easing: 'ease-in' });
}
