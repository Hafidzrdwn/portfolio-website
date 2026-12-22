import type { WindowId, WindowState } from './lab-desk';
import { reducedMotion } from './scroll';

const running = new WeakMap<Element, Animation>();

const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
const easeInOut = 'cubic-bezier(0.77, 0, 0.175, 1)';

const scaleOf = (element: HTMLElement) => element.getBoundingClientRect().width / element.offsetWidth;

// The lab may be drawn smaller than its own pixels, so screen distances are turned back into lab distances.
export const canvasScale = (inside: Element) => scaleOf(inside.closest<HTMLElement>('[data-lab-canvas]')!);

function awayFrame(element: HTMLElement, id: WindowId, via: WindowState['via']): Keyframe {
	if (reducedMotion()) return { opacity: 0 };
	const icon = via === 'dock' && document.querySelector(`[data-dock="${id}"]`)?.getBoundingClientRect();
	if (!icon) return { opacity: 0, transform: 'scale(0.97)' };
	const box = element.getBoundingClientRect();
	const scale = canvasScale(element);
	const x = (icon.left + icon.width / 2 - box.left - box.width / 2) / scale;
	const y = (icon.top + icon.height / 2 - box.top - box.height / 2) / scale;
	return { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.08)` };
}

// Moves a window in or out. Turning around halfway starts from where the window is right now.
export function moveWindow(element: HTMLElement, id: WindowId, via: WindowState['via'], showing: boolean, done: () => void) {
	const current = running.get(element);
	const { transform, opacity } = getComputedStyle(element);
	const here = current?.playState === 'running' ? { transform, opacity } : undefined;
	current?.cancel();
	const away = awayFrame(element, id, via);
	const rest = { opacity: 1, transform: 'none' };
	const toDock = via === 'dock' && !reducedMotion();
	// On the way to the dock the window stays solid until it is nearly there.
	const solid = toDock ? [{ opacity: 1, offset: showing ? 0.3 : 0.75 }] : [];
	const animation = element.animate(showing ? [here ?? away, ...solid, rest] : [here ?? rest, ...solid, away], {
		duration: toDock ? (showing ? 320 : 280) : showing ? 200 : 130,
		easing: toDock && !showing ? easeInOut : easeOut,
	});
	running.set(element, animation);
	animation.finished.then(done, () => {});
}
