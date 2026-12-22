// Two beats that never overlap. The terminal opens like an app window until it fills the screen, then its content blurs over into the lab. The way back plays the same two beats in reverse.
type Spot = { x: number; y: number; scale: number };

const pressMs = 50;
const windowMs = 420;
const loadMs = 340;
const unloadMs = 240;
// The window curve has covered 99% of its way here, so the blur starts on a window that stands still.
const landedMs = 350;
// The way back lifts off while the last of the blur clears, the curve barely moves in its first frames.
const liftOffMs = 200;

// Shoots off, brakes late and lands without drifting.
const windowCurve = 'cubic-bezier(0.5, 0, 0.15, 1.04)';
const fadeCurve = 'cubic-bezier(0.23, 1, 0.32, 1)';
// The page behind is pushed along less than the terminal grows, which gives the zoom its depth.
const pagePush = 0.25;
// Rounded corners would let the page peek through, so the full window reaches this far past the screen.
const bleed = 16;

const root = document.documentElement;
let running: Animation[] = [];

const place = ({ x, y, scale }: Spot) => `translate(${x}px, ${y}px) scale(${scale})`;

function draw(pseudo: string, keyframes: PropertyIndexedKeyframes, timing: KeyframeAnimationOptions) {
	running.push(root.animate(keyframes, { fill: 'both', ...timing, pseudoElement: `::view-transition-${pseudo}` }));
}

function snapshot(name: string) {
	const { width, height, transform } = getComputedStyle(root, `::view-transition-group(${name})`);
	if (!parseFloat(width)) return;
	const { a: scale, e: x, f: y } = new DOMMatrix(transform);
	return { width: parseFloat(width), height: parseFloat(height), spot: { x, y, scale } };
}

// The terminal fills the screen from its title bar down, and the page grows away from the spot the terminal opened from.
function windowPath() {
	const teaser = snapshot('lab-teaser');
	if (!teaser) return;
	const { width, height } = snapshot('root') ?? { width: innerWidth, height: innerHeight };
	const { x, y, scale } = teaser.spot;
	const full = Math.max((width + 2 * bleed) / teaser.width, (height + 2 * bleed) / teaser.height);
	const [centreX, centreY] = [x + (teaser.width * scale) / 2, y + (teaser.height * scale) / 2];
	return {
		terminal: [place(teaser.spot), place({ x: -bleed, y: -bleed, scale: full })],
		page: [place({ x: 0, y: 0, scale: 1 }), place({ x: -centreX * pagePush, y: -centreY * pagePush, scale: 1 + pagePush })],
	};
}

// Dips the terminal the moment it is clicked, which also bridges the page load.
export async function press(teaser: HTMLElement) {
	const dip = teaser.animate({ transform: ['none', 'scale(0.96)'] }, { duration: pressMs, easing: 'ease-out', fill: 'forwards' });
	running.push(dip);
	await dip.finished.catch(() => {});
}

// A finished animation still holds its last frame, and would hold it on the next view transition too.
export function clearZoom() {
	for (const animation of running) animation.cancel();
	running = [];
}

export function enterLab() {
	const path = windowPath();
	const load = { duration: loadMs, delay: path ? landedMs : 0, easing: fadeCurve };
	if (path) {
		const open = { duration: windowMs, easing: windowCurve };
		draw('group(lab-teaser)', { transform: path.terminal }, open);
		draw('old(root)', { transform: path.page }, open);
		draw('old(lab-teaser)', { opacity: [1, 0], filter: ['blur(0px)', 'blur(8px)'] }, load);
	}
	draw('new(root)', { opacity: [0, 1] }, path ? { duration: 1, delay: landedMs - 1 } : load);
	draw('new(root)', { filter: ['blur(18px)', 'blur(0px)'] }, load);
}

export function leaveLab() {
	const path = windowPath();
	const unload = { duration: unloadMs, easing: fadeCurve };
	draw('old(root)', { filter: ['blur(0px)', 'blur(18px)'] }, unload);
	draw('old(root)', { opacity: [1, 0] }, path ? { duration: 1, delay: liftOffMs - 1 } : unload);
	if (!path) return;
	const close = { duration: windowMs, delay: liftOffMs, easing: windowCurve };
	draw('new(lab-teaser)', { opacity: [0, 1], filter: ['blur(8px)', 'blur(0px)'] }, unload);
	draw('group(lab-teaser)', { transform: path.terminal.toReversed() }, close);
	draw('new(root)', { transform: path.page.toReversed() }, close);
}
