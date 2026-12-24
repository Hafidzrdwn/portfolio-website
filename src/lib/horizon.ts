// Each section arrives as a rounded sheet that opens to the full width. It follows the scroll itself, so it never runs ahead of the reader or behind.
const startsAt = 0.95;
const openAt = 0.4;

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let sheets: { section: HTMLElement; sheet: HTMLElement; closed: number }[] = [];
let frame = 0;

function closedAt(top: number) {
	if (reducedMotion.matches) return 0;
	const progress = (top / innerHeight - openAt) / (startsAt - openAt);
	return Math.round(Math.min(1, Math.max(0, progress)) * 1000) / 1000;
}

function update() {
	frame = 0;
	const next = sheets.map(({ section }) => closedAt(section.getBoundingClientRect().top));
	sheets.forEach((entry, index) => {
		if (entry.closed === next[index]) return;
		entry.closed = next[index];
		entry.sheet.style.setProperty('--closed', String(entry.closed));
	});
}

function requestUpdate() {
	frame ||= requestAnimationFrame(update);
}

function connect() {
	sheets = [...document.querySelectorAll<HTMLElement>('[data-sheet]')].map((sheet) => ({ section: sheet.parentElement!, sheet, closed: 0 }));
	update();
}

export function initHorizon() {
	addEventListener('scroll', requestUpdate, { passive: true });
	addEventListener('resize', requestUpdate, { passive: true });
	reducedMotion.addEventListener('change', requestUpdate);
	document.addEventListener('astro:after-swap', connect);
	connect();
}
