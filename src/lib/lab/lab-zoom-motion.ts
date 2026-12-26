const throughMs = 620;
const glideCurve = 'cubic-bezier(0.22, 1, 0.36, 1)';

let running: Animation[] = [];

export function draw(snapshot: string, keyframes: PropertyIndexedKeyframes, timing: KeyframeAnimationOptions) {
	running.push(document.documentElement.animate(keyframes, { fill: 'both', ...timing, pseudoElement: `::view-transition-${snapshot}` }));
}

export function clearMotion() {
	for (const animation of running) animation.cancel();
	running = [];
}

export function enterLab() {
	const closeUp = matchMedia('(width >= 64rem)').matches ? 2.2 : 1.4;
	draw('old(root)', { transform: ['scale(1)', `scale(${closeUp})`] }, { duration: throughMs, easing: glideCurve });
	draw('old(root)', { opacity: [1, 0] }, { duration: throughMs * 0.55, easing: 'ease-out' });
	draw('new(root)', { transform: ['scale(0.9)', 'scale(1)'] }, { duration: throughMs, easing: glideCurve });
}
