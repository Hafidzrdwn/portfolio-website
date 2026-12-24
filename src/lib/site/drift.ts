// Parallax for [data-drift="px"]: the element trails the scroll by that distance while its section comes in, and eases into place before it is read.
const settledAt = 0.3;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let layers: { section: HTMLElement; element: HTMLElement; distance: number; offset: number }[] = [];
let frame = 0;

function offsetAt(top: number, distance: number) {
	if (reducedMotion.matches) return 0;
	const progress = Math.min(1, Math.max(0, (top / innerHeight - settledAt) / (1 - settledAt)));
	return Math.round(distance * progress ** 2 * 10) / 10;
}

function update() {
	frame = 0;
	const tops = new Map(layers.map(({ section }) => [section, 0]));
	for (const section of tops.keys()) tops.set(section, section.getBoundingClientRect().top);
	for (const layer of layers) {
		const offset = offsetAt(tops.get(layer.section)!, layer.distance);
		if (offset === layer.offset) continue;
		layer.offset = offset;
		layer.element.style.translate = offset ? `0 ${offset}px` : '';
		// Its own layer only while it moves, which keeps the text from shimmering between pixels.
		layer.element.style.willChange = offset ? 'translate' : '';
	}
}

function requestUpdate() {
	frame ||= requestAnimationFrame(update);
}

function connect() {
	layers = [...document.querySelectorAll<HTMLElement>('[data-drift]')].map((element) => ({
		section: element.closest<HTMLElement>('section')!,
		element,
		distance: Number(element.dataset.drift),
		offset: 0,
	}));
	update();
}

export function initDrift() {
	addEventListener('scroll', requestUpdate, { passive: true });
	addEventListener('resize', requestUpdate, { passive: true });
	reducedMotion.addEventListener('change', requestUpdate);
	document.addEventListener('astro:after-swap', connect);
	connect();
}
