import type { WindowId, WindowState } from './lab-desk';
import { startGenie, type Spot } from './lab-genie';
import { reducedMotion } from '@/lib/site/scroll';

const fades = new WeakMap<Element, Animation>();
const genies = new WeakMap<Element, ReturnType<typeof startGenie>>();
// The dock drops the project's icon as its window returns, so the place it had is kept.
const dockSpots = new Map<WindowId, DOMRect>();

const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';

const scaleOf = (element: HTMLElement) => element.getBoundingClientRect().width / element.offsetWidth;

// The lab may be drawn smaller than its own pixels, so screen distances are turned back into lab distances.
export const canvasScale = (inside: Element) => scaleOf(inside.closest<HTMLElement>('[data-lab-canvas]')!);

function dockSpot(element: HTMLElement, id: WindowId): Spot | undefined {
	const icon = document.querySelector(`[data-dock="${id}"]`)?.getBoundingClientRect() ?? dockSpots.get(id);
	if (!icon) return;
	dockSpots.set(id, icon);
	const box = element.getBoundingClientRect();
	const scale = canvasScale(element);
	const middle = (icon.top + icon.height / 2 - box.top) / scale;
	return middle > element.offsetHeight / 2 ? { left: (icon.left - box.left) / scale, width: icon.width / scale, middle } : undefined;
}

// A project opened from Finder grows out of its icon there.
function fromFinder(element: HTMLElement): Keyframe | undefined {
	const icon = document.querySelector('[data-picked]')?.getBoundingClientRect();
	if (!icon?.width) return;
	const box = element.getBoundingClientRect();
	const scale = canvasScale(element);
	const x = (icon.left + icon.width / 2 - box.left - box.width / 2) / scale;
	const y = (icon.top + icon.height / 2 - box.top - box.height / 2) / scale;
	return { opacity: 0, transform: `translate(${x}px, ${y}px) scale(${icon.width / box.width}, ${icon.height / box.height})` };
}

function fade(element: HTMLElement, id: WindowId, showing: boolean, done: () => void) {
	const current = fades.get(element);
	const { transform, opacity } = getComputedStyle(element);
	const here = current?.playState === 'running' ? { transform, opacity } : undefined;
	current?.cancel();
	const grown = showing && id === 'app' && !reducedMotion() ? fromFinder(element) : undefined;
	const away = grown ?? (reducedMotion() ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.97)' });
	const rest = { opacity: 1, transform: 'none' };
	const solid = grown ? [{ opacity: 1, offset: 0.25 }] : [];
	const animation = element.animate(showing ? [here ?? away, ...solid, rest] : [here ?? rest, away], { duration: grown ? 380 : showing ? 200 : 130, easing: easeOut });
	fades.set(element, animation);
	animation.finished.then(done, () => {});
}

function gulp(id: WindowId) {
	document.querySelector(`[data-dock="${id}"]`)?.animate({ scale: [1, 1.14, 1] }, { duration: 240, easing: 'ease-out' });
}

// Moves a window in or out. Turning around halfway starts from where the window is right now.
export function moveWindow(element: HTMLElement, id: WindowId, via: WindowState['via'], showing: boolean, done: () => void) {
	const genie = genies.get(element);
	const arrive = () => {
		genies.delete(element);
		done();
		if (!showing) gulp(id);
	};
	if (genie && via === 'dock') return genie.turn(showing, arrive);
	genie?.drop();
	genies.delete(element);
	const spot = via === 'dock' && !reducedMotion() ? dockSpot(element, id) : undefined;
	if (!spot) return fade(element, id, showing, done);
	fades.get(element)?.cancel();
	genies.set(element, startGenie(element, spot, canvasScale(element), showing, arrive));
}
