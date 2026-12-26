export function initLoops() {
	const observer = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) target.toggleAttribute('data-looping', isIntersecting);
	});
	document.addEventListener('astro:page-load', () => {
		observer.disconnect();
		for (const loop of document.querySelectorAll('[data-loop]')) observer.observe(loop);
	});
}
