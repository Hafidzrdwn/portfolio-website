// Drawn on the snapshots of a view transition: the camera moves on through the screen it logged in on, and the lab comes up behind it.
const throughMs = 620;
const glideCurve = 'cubic-bezier(0.22, 1, 0.36, 1)';

let running: Animation[] = [];

export function draw(snapshot: string, keyframes: PropertyIndexedKeyframes, timing: KeyframeAnimationOptions) {
	running.push(document.documentElement.animate(keyframes, { fill: 'both', ...timing, pseudoElement: `::view-transition-${snapshot}` }));
}

// A finished animation still holds its last frame, and would hold it on the next view transition too.
export function clearMotion() {
	for (const animation of running) animation.cancel();
	running = [];
}

export function enterLab() {
	// On a narrow screen a closer camera would push the login text past the edges.
	const closeUp = matchMedia('(width >= 64rem)').matches ? 2.2 : 1.4;
	draw('old(root)', { transform: ['scale(1)', `scale(${closeUp})`] }, { duration: throughMs, easing: glideCurve });
	draw('old(root)', { opacity: [1, 0] }, { duration: throughMs * 0.55, easing: 'ease-out' });
	draw('new(root)', { transform: ['scale(0.9)', 'scale(1)'] }, { duration: throughMs, easing: glideCurve });
}
