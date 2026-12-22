// The way home: wet paint runs down over the lab, the pages trade places while it covers the screen, and it drips off the home page. The paint is drawn once and only slides, reshaping it every frame made Firefox drop frames.
const pourMs = 520;
const drainMs = 620;
// Lets go slowly and picks up speed, then leaves at the speed it had.
const pourCurve = 'cubic-bezier(0.4, 0.1, 0.75, 0.85)';
const drainCurve = 'cubic-bezier(0.2, 0.25, 0.7, 1)';

const pointGap = 6;
const dripGap = 95;
// Shares of the screen height: the strands trailing above the paint, the paint itself, the drips running ahead of it.
const tail = 0.22;
const body = 1.06;
const drips = 0.4;
const paintHeight = tail + body + drips;

let paint: HTMLElement | undefined;

const between = (least: number, most: number) => least + Math.random() * (most - least);

// Steep sides and a round tip read as a drip, a sine would read as a wave.
function dripEdge(longest: number) {
	const count = Math.max(6, Math.round(innerWidth / dripGap));
	const hanging = Array.from({ length: count }, (_, index) => ({
		centre: ((index + between(0, 1)) / count) * innerWidth,
		width: between(0.2, 0.6) * dripGap,
		// Most drips stay short and a few run far ahead.
		length: between(0.3, 1) ** 2.5 * longest,
	}));
	const xs = Array.from({ length: Math.ceil(innerWidth / pointGap) + 1 }, (_, index) => index * pointGap);
	return xs.map((x) => ({ x, reach: Math.max(...hanging.map(({ centre, width, length }) => length * Math.exp(-(Math.abs((x - centre) / width) ** 3)))) }));
}

function paintCoat(colour: string, share: number) {
	const top = dripEdge(tail * share * innerHeight).map(({ x, reach }) => `${x} ${Math.round(tail * innerHeight - reach)}`);
	const bottom = dripEdge(drips * share * innerHeight).map(({ x, reach }) => `${x} ${Math.round((tail + body) * innerHeight + reach)}`);
	return `<path fill="var(${colour})" d="M${[...top, ...bottom.reverse()].join('L')}Z"/>`;
}

const slide = (screens: number, stretch = 1) => `translateY(${Math.round(screens * innerHeight)}px) scaleY(${stretch})`;
const covering = slide(-tail - 0.03);

export async function pourPaint() {
	const layer = document.createElement('div');
	layer.className = 'pointer-events-none fixed inset-x-0 top-0 z-60 origin-top will-change-transform';
	layer.ariaHidden = 'true';
	layer.style.height = `${paintHeight * innerHeight}px`;
	layer.innerHTML = `<svg class="size-full">${paintCoat('--color-success-strong', 1)}${paintCoat('--color-commit-4', 0.7)}</svg>`;
	document.body.append(layer);
	paint = layer;
	// The drips grow longer on the way down.
	await layer.animate({ transform: [slide(-paintHeight * 0.75, 0.75), covering] }, { duration: pourMs, easing: pourCurve, fill: 'forwards' }).finished.catch(() => {});
}

export function carryPaintOver() {
	if (paint) document.body.append(paint);
}

export async function drainPaint() {
	await paint?.animate({ transform: [covering, slide(1.02)] }, { duration: drainMs, easing: drainCurve, fill: 'forwards' }).finished.catch(() => {});
}

export function removePaint() {
	paint?.remove();
	paint = undefined;
}
