// Draws the lab as a window that zooms out of the teaser terminal, or back into it, on the snapshots of a view transition.
type Box = { x: number; y: number; width: number; height: number };

const openMs = 420;
const closeMs = 360;
const windowRadius = 16;
const pageDim = 0.55;
const steps = 24;

// A short launch, then full speed with hardly any tail.
const zap = (t: number) => 1 - (1 - t ** 1.4) ** 3;
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const root = document.documentElement;
let running: Animation[] = [];

function snapshotBox(name: string): Box | undefined {
	const { width, height, transform } = getComputedStyle(root, `::view-transition-group(${name})`);
	if (!parseFloat(width)) return;
	const { e: x, f: y } = new DOMMatrix(transform);
	return { x, y, width: parseFloat(width), height: parseFloat(height) };
}

// A finished zoom still holds its last frame, and would hold it on the next view transition too.
export function clearZoom() {
	for (const animation of running) animation.cancel();
	running = [];
}

export function zoomLab(to: 'lab' | 'home') {
	const screen = { x: 0, y: 0, width: innerWidth, height: innerHeight, ...snapshotBox('root') };
	const teaser = snapshotBox('lab-teaser');
	const start = teaser ?? { x: screen.width * 0.2, y: screen.height * 0.2, width: screen.width * 0.6, height: screen.height * 0.6 };

	// Both layers are sampled from one path, so the terminal and the lab share the same edges in every frame.
	const boxes = Array.from({ length: steps + 1 }, (_, step) => {
		const t = zap(step / steps);
		return { x: mix(start.x, 0, t), y: mix(start.y, 0, t), width: mix(start.width, screen.width, t), height: mix(start.height, screen.height, t), radius: mix(windowRadius, 0, t) };
	});
	// The lab keeps its proportions, the window crops it.
	const lab = boxes.map(({ x, y, width, height, radius }) => {
		const scale = Math.max(width / screen.width, height / screen.height);
		const [cropX, cropY] = [(screen.width - width / scale) / 2, (screen.height - height / scale) / 2];
		return { transform: `translate(${x - cropX * scale}px, ${y - cropY * scale}px) scale(${scale})`, clipPath: `inset(${cropY}px ${cropX}px round ${radius / scale}px)` };
	});
	const terminal = boxes.map(({ x, y, width, height }) => ({ transform: `translate(${x}px, ${y}px) scale(${width / start.width}, ${height / start.height})` }));

	const opening = to === 'lab';
	const [labSide, homeSide] = opening ? ['new', 'old'] : ['old', 'new'];
	const draw = (pseudo: string, keyframes: Keyframe[] | PropertyIndexedKeyframes) =>
		running.push(root.animate(keyframes, { duration: opening ? openMs : closeMs, direction: opening ? 'normal' : 'reverse', fill: 'both', pseudoElement: `::view-transition-${pseudo}` }));

	draw(`${labSide}(root)`, lab);
	draw(`${homeSide}(root)`, { opacity: [1, pageDim] });
	if (!teaser) {
		draw(`${labSide}(root)`, { opacity: [0, 1, 1], offset: [0, 0.3, 1] });
		return;
	}
	draw('group(lab-teaser)', terminal);
	draw(`${homeSide}(lab-teaser)`, { opacity: [1, 1, 0, 0], offset: [0, 0.16, 0.42, 1] });
}
