// The hero avatar rests as a head, waves by itself every few seconds and holds the wave while the cursor is on the pill.
const restMs = 3000;
const waveMs = 2300;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let headline: HTMLElement | null = null;
let onScreen = false;
let timer = 0;

const canWave = () => onScreen && !document.hidden && !reducedMotion.matches;

function rest() {
	clearTimeout(timer);
	delete headline?.dataset.waving;
	if (canWave()) timer = window.setTimeout(waveOnce, restMs);
}

function wave() {
	clearTimeout(timer);
	if (headline && canWave()) headline.dataset.waving = '';
}

function waveOnce() {
	wave();
	timer = window.setTimeout(rest, waveMs);
}

const observer = new IntersectionObserver((entries) => {
	onScreen = entries.at(-1)!.isIntersecting;
	rest();
});

function connect() {
	observer.disconnect();
	onScreen = false;
	headline = document.querySelector('[data-greeting]');
	rest();
	if (!headline) return;
	observer.observe(headline);
	for (const pill of headline.querySelectorAll('[data-avatar-pill]')) {
		// A tap has no hover to hold, so it waves once.
		pill.addEventListener('pointerenter', (event) => ((event as PointerEvent).pointerType === 'touch' ? waveOnce() : wave()));
		pill.addEventListener('pointerleave', (event) => {
			if ((event as PointerEvent).pointerType !== 'touch') rest();
		});
	}
}

export function initGreeting() {
	document.addEventListener('astro:page-load', connect);
	document.addEventListener('visibilitychange', rest);
	reducedMotion.addEventListener('change', rest);
}
