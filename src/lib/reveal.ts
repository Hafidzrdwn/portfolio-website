// A block plays its entrance once, the first time it scrolls into view. Blocks already on screen, or seen before a page swap, stay put.
const seen = new Set<string>();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function play(block: HTMLElement) {
	block.dataset.revealState = 'in';
	block.dispatchEvent(new Event('reveal'));
	// Entrance delays must not linger on the hover transitions that follow.
	setTimeout(() => (block.dataset.revealState = 'done'), Number(block.dataset.revealMs ?? 0));
}

// A jump to another section scrolls past blocks on its way, and those keep their entrance for later.
const settleMs = 120;
const shownFrom = 0.4;

function arm() {
	const inView = new Set<HTMLElement>();
	let settling: ReturnType<typeof setTimeout> | undefined;

	function playAll() {
		// A Vue island that is still waking up would miss its own entrance.
		const awake = [...inView].filter((block) => !block.closest('astro-island[ssr]'));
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
			for (const { intersectionRatio, target } of entries) intersectionRatio >= shownFrom ? inView.add(target as HTMLElement) : inView.delete(target as HTMLElement);
			settling ??= setTimeout(playAll, settleMs);
		},
		// The lowest part of the screen does not count, the reader is not looking there yet.
		{ rootMargin: '0px 0px -20% 0px', threshold: shownFrom },
	);
	for (const block of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
		const name = block.dataset.reveal!;
		const onScreen = block.getBoundingClientRect().top < innerHeight;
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
