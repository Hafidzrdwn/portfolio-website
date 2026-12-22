const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// One card is selected by a click, hovering or focusing another opens it only for as long as that lasts.
export function initEvents(root: HTMLElement) {
	const gallery = root.querySelector<HTMLElement>('[data-gallery]')!;
	const cards = [...gallery.querySelectorAll<HTMLElement>('[data-event]')];
	const dots = [...root.querySelectorAll<HTMLElement>('[data-dot]')];
	let selected = cards[0];

	const cardOf = (event: Event) => (event.target as Element).closest<HTMLElement>('[data-event]');

	const open = (card: HTMLElement) => {
		for (const other of cards) {
			other.toggleAttribute('data-open', other === card);
			other.querySelector('button')!.setAttribute('aria-expanded', String(other === card));
		}
	};

	const select = (card: HTMLElement) => {
		selected = card;
		for (const other of cards) other.toggleAttribute('data-selected', other === card);
		open(card);
		// Every card before the opened one ends up closed, so its resting place is known before the widths settle.
		const closedWidth = Math.min(...cards.map((other) => other.offsetWidth));
		const left = cards.indexOf(card) * (closedWidth + parseFloat(getComputedStyle(gallery).columnGap));
		gallery.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
	};

	gallery.addEventListener('click', (event) => {
		const card = cardOf(event);
		if (card) select(card);
	});
	gallery.addEventListener('pointerover', (event) => {
		const card = cardOf(event);
		if (card && event.pointerType !== 'touch') open(card);
	});
	gallery.addEventListener('pointerleave', () => open(selected));
	gallery.addEventListener('focusin', (event) => {
		const card = cardOf(event);
		if (card && (event.target as Element).matches(':focus-visible')) open(card);
	});
	gallery.addEventListener('focusout', (event) => {
		if (!gallery.contains(event.relatedTarget as Node | null)) open(selected);
	});
	gallery.addEventListener(
		'scroll',
		() => {
			const travel = gallery.scrollWidth - gallery.clientWidth;
			const active = travel > 0 ? Math.round((gallery.scrollLeft / travel) * (dots.length - 1)) : 0;
			dots.forEach((dot, index) => dot.toggleAttribute('data-active', index === active));
		},
		{ passive: true },
	);
}
