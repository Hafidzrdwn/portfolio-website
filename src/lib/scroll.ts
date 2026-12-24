export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let glide = 0;
let passing = false;
// The last stretch of a glide is slow and short, so by then the reader has arrived.
const landingFrom = 0.85;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
// Short hops settle in 0.6s, a full-page trip takes up to 1.4s, so speed stays readable at any distance.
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

// A lazy section is an empty box of a guessed height until it comes close, which would move the page after a jump. These render now, and stay rendered because Firefox scrolls away when they turn lazy again. The containment is the one lazy sections have.
export function renderNow(sections: HTMLElement[]) {
	for (const section of sections) Object.assign(section.style, { contentVisibility: 'visible', contain: 'content' });
}

export const lazySections = () => [...document.querySelectorAll<HTMLElement>('.render-lazy')];

// The target is measured every frame because offscreen sections render as they come close and shift what lies below them.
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

// Keeps an element where the reader sees it while something above it changes height.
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

// Wheel and touch scrolling stay native. Only anchors on this page glide to their section, links to another page stay with the router.
export function initAnchorScroll() {
	document.addEventListener(
		'click',
		(event) => {
			const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
			const jump = link && isPlainClick(event) && samePageTarget(link);
			if (!jump) return;
			event.preventDefault();
			glideTo(jump.target);
			// A link opened from the keyboard takes the focus along, so Tab goes on from the section.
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

// A modal sheet freezes the page behind it. Padding stands in for the scrollbar, so the page does not shift.
export function setScrollLocked(locked: boolean) {
	if (locked) stopGlide();
	const root = document.documentElement;
	root.style.paddingRight = locked ? `${innerWidth - root.clientWidth}px` : '';
	root.style.overflow = locked ? 'hidden' : '';
}
