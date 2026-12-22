// The headline toggle switches between the finished headline and the components behind it.
export function initBlueprint() {
	document.addEventListener('click', (event) => {
		const headline = (event.target as Element).closest('[data-blueprint-toggle]')?.closest('h1');
		if (!headline) return;
		const on = headline.toggleAttribute('data-blueprint');
		for (const toggle of headline.querySelectorAll('[data-blueprint-toggle]')) toggle.setAttribute('aria-pressed', String(on));
	});
}
