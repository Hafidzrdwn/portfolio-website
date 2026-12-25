// An endless animation runs only while it is on screen. One that starts inside a lazy section before that section is drawn makes Chrome redo the whole page on every frame.
export function initLoops() {
	const observer = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) target.toggleAttribute('data-looping', isIntersecting);
	});
	document.addEventListener('astro:page-load', () => {
		observer.disconnect();
		for (const loop of document.querySelectorAll('[data-loop]')) observer.observe(loop);
	});
}
