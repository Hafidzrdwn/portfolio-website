// Pictures and links stay put. Selected text can still be dragged, that drag starts on a text node or in a field.
export function initDragGuard() {
	document.addEventListener('dragstart', (event) => {
		if (event.target instanceof Element && !event.target.matches('input, textarea')) event.preventDefault();
	});
}
