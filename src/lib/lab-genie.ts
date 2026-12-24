// The genie: a copy of the window, cut into strips, is pulled through a funnel into its dock icon. Every strip is a trapezoid that continues the one above, so together they bend.
export interface Spot {
	left: number;
	width: number;
	// The middle of the icon, seen from the window's top edge.
	middle: number;
}

type Size = { width: number; height: number };
type Span = { top: number; bottom: number };

const stripCount = 12;
const samples = 24;
// How far a strip reaches under the next one. A thin overlap shrinks along with the window and lets the desktop shine through as lines.
const tuck = 6;
const outMs = 460;
const inMs = 440;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const smooth = (t: number) => t * t * (3 - 2 * t);

// The lower edge reaches for the icon first, then the rest slides down after it and speeds up on the way.
function funnelAt(progress: number, { width, height }: Size, spot: Spot) {
	const reach = smooth(clamp(progress / 0.55));
	const top = mix(0, spot.middle - 5, clamp((progress - 0.18) / 0.82) ** 1.9);
	const bottom = mix(height, spot.middle + 5, reach);
	return (share: number) => {
		const y = mix(top, bottom, share);
		const bend = smooth(clamp(y / spot.middle)) * reach;
		return { y, left: mix(0, spot.left, bend), right: mix(width, spot.left + spot.width, bend) };
	};
}

// Maps a width x height box onto a trapezoid with level top and bottom edges.
function trapezoid({ width, height }: Size, upper: { y: number; left: number; right: number }, lower: typeof upper) {
	const [wide, narrow] = [upper.right - upper.left, lower.right - lower.left];
	const ratio = wide / narrow;
	const [a, b, d, g] = [wide / width, (ratio * lower.left - upper.left) / height, (ratio * lower.y - upper.y) / height, (ratio - 1) / height];
	return `matrix3d(${[a, 0, 0, 0, b, d, 0, g, 0, 0, 1, 0, upper.left, upper.y, 0, 1].map((value) => value.toFixed(8)).join()})`;
}

// Copies what a strip shows. Everything outside it becomes an empty box of the same size, so all strips together cost little more than one window.
function copyBetween(source: HTMLElement, strip: Span, spans: Map<Element, Span & Size>, scrolled: [HTMLElement, number][]) {
	const copy = source.cloneNode(false) as HTMLElement;
	copy.removeAttribute('id');
	if (source instanceof HTMLInputElement) (copy as HTMLInputElement).value = source.value;
	if (source.scrollHeight > source.clientHeight) {
		// A copy that could scroll would get a layer of its own in every strip.
		copy.style.overflow = 'hidden';
		if (source.scrollTop) scrolled.push([copy, source.scrollTop]);
	}
	for (const child of source.childNodes) {
		if (!(child instanceof HTMLElement)) {
			copy.append(child.cloneNode(true));
			continue;
		}
		const { top, bottom, width, height } = spans.get(child)!;
		if (bottom >= strip.top && top <= strip.bottom) copy.append(copyBetween(child, strip, spans, scrolled));
		else {
			const blank = child.cloneNode(false) as HTMLElement;
			blank.removeAttribute('id');
			Object.assign(blank.style, { boxSizing: 'border-box', flex: 'none', width: `${width}px`, height: `${height}px` });
			copy.append(blank);
		}
	}
	return copy;
}

export function startGenie(element: HTMLElement, spot: Spot, scale: number, showing: boolean, onDone: () => void) {
	const size = { width: element.offsetWidth, height: element.offsetHeight };
	const origin = element.getBoundingClientRect().top;
	const spans = new Map([...element.querySelectorAll('*')].map((child) => {
		const box = child.getBoundingClientRect();
		return [child, { top: (box.top - origin) / scale, bottom: (box.bottom - origin) / scale, width: box.width / scale, height: box.height / scale }];
	}));
	const scrolled: [HTMLElement, number][] = [];
	// Whole steps keep the content of neighbouring strips on the same pixels on scaled screens.
	const edgeAt = (index: number) => Math.round((index * size.height) / stripCount / 4) * 4;
	const slices = Array.from({ length: stripCount }, (_, index) => ({ top: edgeAt(index), bottom: index === stripCount - 1 ? size.height : edgeAt(index + 1) + tuck }));
	const funnels = Array.from({ length: samples + 1 }, (_, sample) => funnelAt(sample / samples, size, spot));

	const layer = document.createElement('div');
	layer.className = 'pointer-events-none absolute **:animate-none! **:transition-none!';
	layer.inert = true;
	Object.assign(layer.style, { left: `${element.offsetLeft}px`, top: `${element.offsetTop}px`, width: `${size.width}px`, height: `${size.height}px`, zIndex: element.style.zIndex });

	const placed = { opacity: '1', left: '0', width: `${size.width}px`, height: `${size.height}px`, maxHeight: 'none' };
	const shadow = element.cloneNode(false) as HTMLElement;
	shadow.removeAttribute('id');
	Object.assign(shadow.style, placed, { top: '0' });
	layer.append(shadow);

	const strips = slices.map(({ top, bottom }) => {
		const strip = document.createElement('div');
		// The mask hides nothing. It makes Firefox draw a strip flat before bending it, otherwise the window's border shows up along every cut.
		strip.style.maskImage = 'linear-gradient(#000, #000)';
		Object.assign(strip.style, { position: 'absolute', inset: '0 auto auto 0', width: placed.width, height: `${bottom - top}px`, contain: 'strict', transformOrigin: '0 0', willChange: 'transform' });
		const copy = copyBetween(element, { top, bottom }, spans, scrolled);
		Object.assign(copy.style, placed, { top: `${-top}px`, boxShadow: 'none' });
		strip.append(copy);
		layer.append(strip);
		return strip;
	});
	element.offsetParent!.append(layer);
	for (const [copy, top] of scrolled) copy.scrollTop = top;
	// Hidden this way it keeps the keyboard focus it may just have been given.
	element.style.opacity = '0';

	const timing: KeyframeAnimationOptions = { duration: outMs, fill: 'both' };
	const animations = strips.map((strip, index) => {
		const { top, bottom } = slices[index];
		return strip.animate(funnels.map((at) => ({ transform: trapezoid({ width: size.width, height: bottom - top }, at(top / size.height), at(bottom / size.height)) })), timing);
	});
	animations.push(shadow.animate({ opacity: [1, 0, 0], offset: [0, 0.2, 1] }, timing), layer.animate({ opacity: [1, 1, 0], offset: [0, 0.92, 1] }, timing));

	let finish = onDone;
	function drop() {
		for (const animation of animations) animation.cancel();
		layer.remove();
		element.style.opacity = '';
	}
	animations[0].onfinish = () => {
		finish();
		drop();
	};
	// Turning around halfway goes back along the same way.
	function turn(show: boolean, done: () => void) {
		finish = done;
		for (const animation of animations) animation.updatePlaybackRate(show ? -outMs / inMs : 1);
	}
	if (showing) {
		for (const animation of animations) {
			animation.currentTime = outMs;
			animation.playbackRate = -outMs / inMs;
		}
	}
	return { turn, drop };
}
