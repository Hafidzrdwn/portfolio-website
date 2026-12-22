// A block plays its entrance once, the first time it scrolls into view. Blocks already on screen, or seen before a page swap, stay put.
const seen = new Set<string>();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function play(block: HTMLElement) {
	block.dataset.revealState = 'in';
	// Entrance delays must not linger on the hover transitions that follow.
	setTimeout(() => (block.dataset.revealState = 'done'), Number(block.dataset.revealMs ?? 0));
}

function arm() {
	const observer = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				observer.unobserve(target);
				play(target as HTMLElement);
			}
		},
		{ threshold: 0.25 },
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
