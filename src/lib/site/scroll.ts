export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let glide = 0;
let passing = false;
const landingFrom = 0.85;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const glideMs = (distance: number) => Math.min(1400, Math.max(600, 500 + distance / 5));

function stopGlide() {
	cancelAnimationFrame(glide);
	glide = 0;
	passing = false;
}

export const isGliding = () => glide !== 0;
export const isPassing = () => passing;

export function jumpTo(top: number) {
	stopGlide();
	scrollTo({ top, behavior: 'instant' });
}

export function renderNow(sections: HTMLElement[]) {
	for (const section of sections) Object.assign(section.style, { contentVisibility: 'visible', contain: 'content' });
}

export const lazySections = () => [...document.querySelectorAll<HTMLElement>('.render-lazy')];

function glideTo(target: HTMLElement) {
	const from = scrollY;
	const destination = () => Math.min(scrollY + target.getBoundingClientRect().top, document.documentElement.scrollHeight - innerHeight);
	if (reducedMotion()) return jumpTo(destination());
	stopGlide();
	const duration = glideMs(Math.abs(destination() - from));
	passing = true;
	const start = performance.now();
	const step = (now: number) => {
		const progress = Math.min(1, (now - start) / duration);
		scrollTo({ top: from + (destination() - from) * easeInOutCubic(progress), behavior: 'instant' });
		passing = progress < landingFrom;
		glide = progress < 1 ? requestAnimationFrame(step) : 0;
	};
	glide = requestAnimationFrame(step);
}

export function holdInPlace(target: HTMLElement, ms: number) {
	stopGlide();
	const { top } = target.getBoundingClientRect();
	const start = performance.now();
	const step = (now: number) => {
		scrollBy({ top: target.getBoundingClientRect().top - top, behavior: 'instant' });
		glide = now - start < ms ? requestAnimationFrame(step) : 0;
	};
	glide = requestAnimationFrame(step);
}

export const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

function samePageTarget(link: HTMLAnchorElement) {
	const url = new URL(link.href);
	const samePage = url.origin === location.origin && url.pathname === location.pathname && url.search === location.search;
	if (!samePage || !url.hash || link.target) return;
	const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
	return target && { target, hash: url.hash };
}

export function initAnchorScroll() {
	document.addEventListener(
		'click',
		(event) => {
			const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
			const jump = link && isPlainClick(event) && samePageTarget(link);
			if (!jump) return;
			event.preventDefault();
			glideTo(jump.target);
			if (event.detail === 0) {
				jump.target.tabIndex = -1;
				jump.target.focus({ preventScroll: true });
			}
			history.replaceState(history.state, '', jump.hash);
		},
		{ capture: true },
	);
	for (const input of ['wheel', 'touchstart', 'keydown']) addEventListener(input, stopGlide, { passive: true });
}

export function setScrollLocked(locked: boolean) {
	if (locked) stopGlide();
	const root = document.documentElement;
	root.style.paddingRight = locked ? `${innerWidth - root.clientWidth}px` : '';
	root.style.overflow = locked ? 'hidden' : '';
}
