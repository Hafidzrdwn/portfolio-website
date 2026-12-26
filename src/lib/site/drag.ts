export function initDragGuard() {
	document.addEventListener('dragstart', (event) => {
		if (event.target instanceof Element && !event.target.matches('input, textarea')) event.preventDefault();
	});
}
