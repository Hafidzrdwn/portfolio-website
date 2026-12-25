// Passing over a card on the way to another should not open it.
const intentMs = 70;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Phones swipe through open cards. On wider screens one card is selected by a click, hovering or focusing another opens it only for as long as that lasts.
export function initEvents(root: HTMLElement) {
	const gallery = root.querySelector<HTMLElement>('[data-gallery]')!;
	const cards = [...gallery.querySelectorAll<HTMLElement>('[data-event]')];
	const dots = [...root.querySelectorAll<HTMLElement>('[data-dot]')];
	const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-gallery-step]')];
	let selected = cards[0];
	let intent = 0;

	const cardOf = (event: Event) => (event.target as Element).closest<HTMLElement>('[data-event]');

	const open = (card: HTMLElement) => {
		clearTimeout(intent);
		for (const other of cards) {
			other.toggleAttribute('data-open', other === card);
			other.querySelector('button')!.setAttribute('aria-expanded', String(other === card));
		}
	};

	const select = (card: HTMLElement) => {
		selected = card;
		for (const other of cards) other.toggleAttribute('data-selected', other === card);
		open(card);
	};

	// Where the row rests for each card. The last ones share the end of the row when the screen shows several.
	const places = () => cards.map((card) => Math.min(card.offsetLeft - cards[0].offsetLeft, gallery.scrollWidth - gallery.clientWidth));
	const scrollToPlace = (left: number) => gallery.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
	const nextPlace = (by: number) => (by > 0 ? places().find((place) => place > gallery.scrollLeft + 1) : places().findLast((place) => place < gallery.scrollLeft - 1));

	const mark = () => {
		const distances = places().map((place) => Math.abs(place - gallery.scrollLeft));
		const nearest = distances.lastIndexOf(Math.min(...distances));
		dots.forEach((dot, index) => dot.toggleAttribute('data-active', index === nearest));
		for (const step of steps) step.disabled = nextPlace(Number(step.dataset.galleryStep)) === undefined;
	};

	for (const step of steps) step.addEventListener('click', () => scrollToPlace(nextPlace(Number(step.dataset.galleryStep)) ?? gallery.scrollLeft));
	gallery.addEventListener('scroll', mark, { passive: true });
	gallery.addEventListener('click', (event) => {
		const card = cardOf(event);
		if (card) select(card);
	});
	gallery.addEventListener('pointerover', (event) => {
		const card = cardOf(event);
		if (!card || event.pointerType === 'touch') return;
		clearTimeout(intent);
		intent = window.setTimeout(open, intentMs, card);
	});
	gallery.addEventListener('pointerleave', () => open(selected));
	gallery.addEventListener('focusin', (event) => {
		const card = cardOf(event);
		if (card && (event.target as Element).matches(':focus-visible')) open(card);
	});
	gallery.addEventListener('focusout', (event) => {
		if (!gallery.contains(event.relatedTarget as Node | null)) open(selected);
	});

	return (index: number) => {
		select(cards[index]);
		scrollToPlace(places()[index]);
		// The first one opens the card and is hidden on phones, where only the photo button is left.
		[...cards[index].querySelectorAll('button')].find((button) => button.checkVisibility())?.focus({ preventScroll: true });
	};
}
