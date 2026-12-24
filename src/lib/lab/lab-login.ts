// The way into the lab starts on the page itself: a copy of the teaser terminal opens to full screen and logs in while the lab loads behind it.
const openMs = 420;
// The curve has covered 99% of its way here, so the login starts on a window that stands still.
const landedMs = 350;
const clearMs = 90;
// Shoots off, brakes late and lands without drifting.
const openCurve = 'cubic-bezier(0.5, 0, 0.15, 1.04)';
// Rounded corners would let the page peek through, so the backdrop reaches this far past the screen.
const bleed = 16;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let stage: HTMLElement | undefined;
let hiddenTeaser: HTMLElement | undefined;

export function closeLogin() {
	stage?.remove();
	hiddenTeaser?.style.removeProperty('visibility');
	stage = hiddenTeaser = undefined;
}

function openTerminal(teaser: HTMLElement) {
	const { left, top, width, height } = teaser.getBoundingClientRect();
	const terminal = teaser.cloneNode(true) as HTMLElement;
	terminal.removeAttribute('data-lab-teaser');
	const box = { position: 'absolute', left: '0', top: '0', width: `${width}px`, maxWidth: 'none', height: `${height}px`, transformOrigin: '0 0' };
	Object.assign(terminal.style, box, { boxShadow: 'none' });
	// The terminal fits the width of the screen, and this fills the height it leaves empty on a phone.
	const backdrop = document.createElement('div');
	backdrop.className = 'rounded-panel bg-surface-night shadow-[0_20px_40px_#0f234b29]';
	Object.assign(backdrop.style, box);

	// It lives on the body, a lazy section would clip it.
	const layer = document.createElement('div');
	layer.className = 'fixed inset-0 z-60 overflow-hidden';
	layer.ariaHidden = 'true';
	layer.append(backdrop, terminal);
	document.body.append(layer);
	teaser.style.visibility = 'hidden';
	stage = layer;
	hiddenTeaser = teaser;

	const open = (element: HTMLElement, full: string) =>
		element.animate({ transform: [`translate(${left}px, ${top}px)`, full] }, { duration: openMs, easing: openCurve, fill: 'both' });
	open(terminal, `scale(${innerWidth / width})`);
	open(backdrop, `translate(${-bleed}px, ${-bleed}px) scale(${(innerWidth + 2 * bleed) / width}, ${(innerHeight + 2 * bleed) / height})`);
	return { layer, screen: terminal.lastElementChild };
}

export async function playLogin(teaser: HTMLElement) {
	const template = document.querySelector<HTMLTemplateElement>('template[data-lab-login]');
	if (!template) return;
	const { layer, screen } = openTerminal(teaser);
	await wait(landedMs);
	if (!layer.isConnected) return;
	screen?.animate({ opacity: [1, 0] }, { duration: clearMs, fill: 'forwards' });
	layer.append(template.content.cloneNode(true));
	// Only the login itself, the cursor in the copied terminal blinks forever.
	const login = layer.lastElementChild!;
	await Promise.allSettled(login.getAnimations({ subtree: true }).map((animation) => animation.finished));
}
