/** A picture that cannot be loaded makes room for a line that says so. */
export function initNoteImages() {
	const note = document.querySelector<HTMLElement>('[data-missing-image]');
	if (!note) return;
	const replace = (image: HTMLImageElement) => {
		const line = document.createElement('p');
		line.className = 'rounded-xl bg-bg-muted px-4 py-8 text-center text-14 text-muted';
		line.textContent = note.dataset.missingImage!;
		image.replaceWith(line);
	};
	// The error of an image does not bubble, but it can be caught on the way down.
	note.addEventListener('error', ({ target }) => target instanceof HTMLImageElement && replace(target), true);
	for (const image of note.querySelectorAll('img')) if (image.complete && !image.naturalWidth) replace(image);
}
