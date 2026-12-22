// Drawn on the snapshots of a view transition: the camera moves on through the screen it logged in on, and the lab comes up behind it.
const throughMs = 620;
const glideCurve = 'cubic-bezier(0.22, 1, 0.36, 1)';

let running: Animation[] = [];

function draw(snapshot: 'old' | 'new', keyframes: PropertyIndexedKeyframes, timing: KeyframeAnimationOptions) {
	running.push(document.documentElement.animate(keyframes, { fill: 'both', ...timing, pseudoElement: `::view-transition-${snapshot}(root)` }));
}

// A finished animation still holds its last frame, and would hold it on the next view transition too.
export function clearMotion() {
	for (const animation of running) animation.cancel();
	running = [];
}

export function enterLab() {
	draw('old', { transform: ['scale(1)', 'scale(2.2)'] }, { duration: throughMs, easing: glideCurve });
	draw('old', { opacity: [1, 0] }, { duration: throughMs * 0.55, easing: 'ease-out' });
	draw('new', { transform: ['scale(0.9)', 'scale(1)'] }, { duration: throughMs, easing: glideCurve });
}
