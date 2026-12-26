const arrived = new Set<string>();

function settle({ target }: Event) {
	if (!(target instanceof HTMLImageElement) || !('photo' in target.dataset)) return;
	arrived.add(target.src);
	if (target.dataset.photo !== 'loading') return;
	target.dataset.photo = 'arrived';
}

function hold() {
	for (const photo of document.querySelectorAll<HTMLImageElement>('img[data-photo]')) {
		if (photo.complete) arrived.add(photo.src);
		else if (!arrived.has(photo.src)) photo.dataset.photo = 'loading';
	}
}

export function initPhotos() {
	for (const outcome of ['load', 'error']) document.addEventListener(outcome, settle, true);
	document.addEventListener('astro:after-swap', hold);
	hold();
}
