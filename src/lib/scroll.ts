import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | undefined;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
// Short hops settle in 0.6s, a full-page trip takes up to 1.4s, so speed stays readable at any distance.
const glideSeconds = (distance: number) => Math.min(1.4, Math.max(0.6, 0.5 + distance / 5000));

export function jumpTo(top: number) {
	if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
	else scrollTo({ top, behavior: 'instant' });
}

const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

function samePageTarget(link: HTMLAnchorElement) {
	const url = new URL(link.href);
	const samePage = url.origin === location.origin && url.pathname === location.pathname && url.search === location.search;
	if (!samePage || !url.hash || link.target) return;
	const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
	return target && { target, hash: url.hash };
}

export function initSmoothScroll() {
	const smooth = new Lenis({ autoRaf: true, allowNestedScroll: true });
	lenis = smooth;

	// Anchors on this page glide to their section. Links to another page stay with the router, which lands at the top or the fragment at once.
	document.addEventListener(
		'click',
		(event) => {
			const link = (event.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
			const jump = link && isPlainClick(event) && samePageTarget(link);
			if (!jump) return;
			event.preventDefault();
			const distance = Math.abs(jump.target.getBoundingClientRect().top);
			smooth.scrollTo(jump.target, { duration: glideSeconds(distance), easing: easeInOutCubic });
			history.replaceState(history.state, '', jump.hash);
		},
		{ capture: true },
	);

	// The router swaps the <html> attributes, which would drop the classes Lenis keeps there.
	document.addEventListener('astro:before-swap', (event) => {
		event.newDocument.documentElement.classList.add(...document.documentElement.classList);
	});

	document.addEventListener('astro:after-swap', () => {
		smooth.resize();
		smooth.scrollTo(scrollY, { immediate: true, force: true });
	});
}

// A modal sheet freezes the page behind it, and Lenis has to pause too or the wheel still moves the page.
export function setScrollLocked(locked: boolean) {
	document.documentElement.style.overflow = locked ? 'hidden' : '';
	if (locked) lenis?.stop();
	else lenis?.start();
}
