// The hero avatar rests as a head, waves by itself every few seconds and holds the wave while the cursor is on the pill.
const restMs = 3000;
const waveMs = 2300;
// The opening (html[data-intro], set in Layout.astro) waves as soon as the headline is in focus.
const introWaveMs = 450;
// The first wave stays up until the line below has been stamped.
const introHoldMs = 2700;
const introMs = 3000;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let headline: HTMLElement | null = null;
let onScreen = false;
let greeted = reducedMotion.matches;
let timer = 0;

const canWave = () => onScreen && !document.hidden && !reducedMotion.matches;

function rest() {
	clearTimeout(timer);
	delete headline?.dataset.waving;
	if (canWave()) timer = window.setTimeout(waveOnce, restMs);
}

const keepUnderline = () => greeted && document.querySelector('[data-greeting]')?.setAttribute('data-greeted', '');

function wave() {
	clearTimeout(timer);
	if (!headline || !canWave()) return;
	greeted = true;
	headline.dataset.waving = '';
	keepUnderline();
}

function waveOnce(ms = waveMs) {
	wave();
	timer = window.setTimeout(rest, ms);
}

const observer = new IntersectionObserver((entries) => {
	onScreen = entries.at(-1)!.isIntersecting;
	if (greeted || !('intro' in document.documentElement.dataset)) return rest();
	clearTimeout(timer);
	timer = window.setTimeout(waveOnce, introWaveMs, introHoldMs);
});

function connect() {
	observer.disconnect();
	onScreen = false;
	headline = document.querySelector('[data-greeting]');
	setTimeout(() => delete document.documentElement.dataset.intro, introMs);
	keepUnderline();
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
	document.addEventListener('astro:after-swap', keepUnderline);
	document.addEventListener('visibilitychange', rest);
	reducedMotion.addEventListener('change', rest);
}
