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
		if (!(event.target as Element).matches(':is(a, button):not(:focus-visible)')) light(keyOf(event.target));
	});
	root.addEventListener('focusout', (event) => {
		if (!root.contains(event.relatedTarget as Node | null)) light(undefined);
	});
	return light;
}
