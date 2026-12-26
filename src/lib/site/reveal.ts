import { isPassing, lazySections } from './scroll';

const seen = new Set<string>();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function play(block: HTMLElement) {
	block.dataset.revealState = 'in';
	block.dispatchEvent(new Event('reveal'));
	setTimeout(() => (block.dataset.revealState = 'done'), Number(block.dataset.revealMs ?? 0));
}

const settleMs = 60;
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
		const awake = isPassing() ? [] : [...inView].filter((block) => !block.closest('astro-island[ssr]'));
		settling = awake.length < inView.size ? setTimeout(playAll, settleMs) : undefined;
		awake.forEach((block, order) => {
			inView.delete(block);
			observer.unobserve(block);
			block.style.setProperty('--order', String(order));
			play(block);
		});
	}

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const block = entry.target as HTMLElement;
				if (isShown(entry) && block.dataset.revealState === 'pending') inView.add(block);
				else inView.delete(block);
			}
			settling ??= setTimeout(playAll, settleMs);
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: thresholds },
	);
	const isOnScreen = (element: Element) => element.getBoundingClientRect().top < innerHeight;
	const lazyOnScreen = new Map(lazySections().map((section) => [section, isOnScreen(section)]));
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
		block.dataset.revealState = 'pending';
		observer.observe(block);
	}
}

export function initReveal() {
	document.addEventListener('astro:page-load', arm);
}
