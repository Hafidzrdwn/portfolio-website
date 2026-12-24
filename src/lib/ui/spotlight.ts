// Hovering or focusing a trigger ([data-spot-on]) lights every element in the root whose [data-spot-key] list holds that key, and marks the root so the rest can dim. Returns the switch, for a page that lights by other means.
export function spotlight(root: HTMLElement, onChange?: (key: string | undefined) => void) {
	let current: string | undefined;

	const light = (key: string | undefined) => {
		if (key === current) return;
		current = key;
		root.toggleAttribute('data-spot', !!key);
		for (const element of root.querySelectorAll('[data-lit]')) element.removeAttribute('data-lit');
		if (key) for (const element of root.querySelectorAll(`[data-spot-key~="${key}"]`)) element.setAttribute('data-lit', '');
		onChange?.(key);
	};
	const keyOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-spot-on]')?.dataset.spotOn : undefined);

	root.addEventListener('pointerover', (event) => {
		if (event.pointerType !== 'touch') light(keyOf(event.target));
	});
	root.addEventListener('pointerleave', () => light(keyOf(root.querySelector(':focus-visible'))));
	root.addEventListener('focusin', (event) => {
		// A click leaves the focus behind on a link or button, which must not keep its row lit.
		if (!(event.target as Element).matches(':is(a, button):not(:focus-visible)')) light(keyOf(event.target));
	});
	root.addEventListener('focusout', (event) => {
		if (!root.contains(event.relatedTarget as Node | null)) light(undefined);
	});
	return light;
}
