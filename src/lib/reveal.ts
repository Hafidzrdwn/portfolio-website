import { isPassing, lazySections } from './scroll';

// A block plays its entrance once, the first time it scrolls into view. Blocks already on screen, or seen before a page swap, stay put.
const seen = new Set<string>();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function play(block: HTMLElement) {
	block.dataset.revealState = 'in';
	block.dispatchEvent(new Event('reveal'));
	// Entrance delays must not linger on the hover transitions that follow.
	setTimeout(() => (block.dataset.revealState = 'done'), Number(block.dataset.revealMs ?? 0));
}

const settleMs = 60;
// A block starts once this share of it is in view, or this share of the screen for a tall one. An empty-looking block asks for less with data-reveal-share.
const blockShare = 0.35;
const screenShare = 0.2;
const thresholds = Array.from({ length: 26 }, (_, step) => step / 25);

function isShown({ target, intersectionRect, boundingClientRect, isIntersecting }: IntersectionObserverEntry) {
	const share = Number((target as HTMLElement).dataset.revealShare ?? blockShare);
	return isIntersecting && intersectionRect.height >= Math.min(boundingClientRect.height * share, innerHeight * screenShare) - 1;
}

function arm() {
	const inView = new Set<HTMLElement>();
	let settling: ReturnType<typeof setTimeout> | undefined;

	function playAll() {
		// A jump to another section passes blocks on its way, and those keep their entrance for later. A Vue island that is still waking up would miss its own.
		const awake = isPassing() ? [] : [...inView].filter((block) => !block.closest('astro-island[ssr]'));
		settling = awake.length < inView.size ? setTimeout(playAll, settleMs) : undefined;
		awake.forEach((block, order) => {
			inView.delete(block);
			observer.unobserve(block);
			// Blocks that arrive together can take turns with this.
			block.style.setProperty('--order', String(order));
			play(block);
		});
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const block = entry.target as HTMLElement;
				// A record that was already queued can still arrive after its block has played.
				if (isShown(entry) && block.dataset.revealState === 'pending') inView.add(block);
				else inView.delete(block);
			}
			settling ??= setTimeout(playAll, settleMs);
		},
		// The lowest part of the screen does not count, the reader is not looking there yet.
		{ rootMargin: '0px 0px -8% 0px', threshold: thresholds },
	);
	const isOnScreen = (element: Element) => element.getBoundingClientRect().top < innerHeight;
	// Measuring a block inside a lazy section makes the browser lay that whole section out, so the section answers first.
	const lazyOnScreen = new Map(lazySections().map((section) => [section, isOnScreen(section)]));
	// All measured before the first block changes, or every block would cost its own layout.
	const blocks = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].map((block) => ({
		block,
		onScreen: lazyOnScreen.get(block.closest<HTMLElement>('.render-lazy')!) !== false && isOnScreen(block),
	}));
	for (const { block, onScreen } of blocks) {
		const name = block.dataset.reveal!;
		if (seen.has(name) || onScreen || reducedMotion.matches) {
			seen.add(name);
			continue;
		}
		seen.add(name);
		// Pending styles carry transition: none, since offscreen content skips its animations and would never reach them.
		block.dataset.revealState = 'pending';
		observer.observe(block);
	}
}

export function initReveal() {
	document.addEventListener('astro:page-load', arm);
}
