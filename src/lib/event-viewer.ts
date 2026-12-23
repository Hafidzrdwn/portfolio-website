import { reducedMotion, setScrollLocked } from './scroll';

const closeMs = 150;
const settleMs = 120;

// Shows the event photos without the text on top. The page follows along, so closing lands on the card seen last.
export function initEventViewer(root: HTMLElement, selectCard: (index: number) => void) {
	const viewer = root.querySelector<HTMLDialogElement>('[data-event-viewer]')!;
	const track = viewer.querySelector<HTMLElement>('[data-track]')!;
	const label = viewer.querySelector<HTMLElement>('[data-position-label]')!;
	const photos = viewer.querySelectorAll('img');
	const openers = [...root.querySelectorAll<HTMLElement>('[data-view-photo]')];
	const total = openers.length;
	let opened = 0;
	let index = 0;
	let settle = 0;

	const mark = (next: number) => {
		index = next;
		label.textContent = viewer.dataset.position!.replace('{n}', String(index + 1)).replace('{total}', String(total));
	};

	const show = (next: number, behavior: ScrollBehavior) => {
		mark((next + total) % total);
		track.scrollTo({ left: index * track.clientWidth, behavior });
	};
	const step = (by: number) => show(index + by, reducedMotion() ? 'instant' : 'smooth');

	const open = (opener: HTMLElement) => {
		const { left, top, width, height } = opener.getBoundingClientRect();
		setScrollLocked(true);
		// The photo the card already loaded stands in until the large one arrives.
		openers.forEach((other, i) => (photos[i].style.backgroundImage = `url("${other.closest('[data-event]')!.querySelector('img')!.currentSrc}")`));
		viewer.showModal();
		viewer.style.transformOrigin = `${left + width / 2 - viewer.offsetLeft}px ${top + height / 2 - viewer.offsetTop}px`;
		opened = openers.indexOf(opener);
		show(opened, 'instant');
	};

	// Firefox drops a closed dialog out of the top layer at once, so it fades out before it closes.
	const close = () => {
		if ('closing' in viewer.dataset) return;
		viewer.dataset.closing = '';
		setTimeout(() => viewer.close(), closeMs);
	};

	for (const opener of openers) opener.addEventListener('click', () => open(opener));
	for (const button of viewer.querySelectorAll<HTMLElement>('[data-step]')) button.addEventListener('click', () => step(Number(button.dataset.step)));
	viewer.querySelector('[data-close]')!.addEventListener('click', close);
	// The content fills the dialog, so a click on the dialog itself came through the backdrop.
	viewer.addEventListener('click', (event) => event.target === viewer && close());
	viewer.addEventListener('cancel', (event) => {
		event.preventDefault();
		close();
	});
	viewer.addEventListener('keydown', (event) => {
		const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		if (!by) return;
		event.preventDefault();
		step(by);
	});
	viewer.addEventListener('close', () => {
		delete viewer.dataset.closing;
		setScrollLocked(false);
		if (index !== opened) selectCard(index);
	});
	track.addEventListener(
		'scroll',
		() => {
			clearTimeout(settle);
			settle = window.setTimeout(() => viewer.open && mark(Math.round(track.scrollLeft / track.clientWidth)), settleMs);
		},
		{ passive: true },
	);
}
