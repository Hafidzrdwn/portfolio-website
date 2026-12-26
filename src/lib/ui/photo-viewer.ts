import { reducedMotion, setScrollLocked } from '@/lib/site/scroll';

const closeMs = 150;
const settleMs = 120;

interface Options {
	openers: Iterable<HTMLElement>;
	thumb: (photo: number) => HTMLImageElement;
	isListed?: (photo: number) => boolean;
	onLeave: (photo: number) => void;
}

export function initPhotoViewer(name: string, { openers, thumb, isListed = () => true, onLeave }: Options) {
	const viewer = document.querySelector<HTMLDialogElement>(`[data-photo-viewer="${name}"]`)!;
	const track = viewer.querySelector<HTMLElement>('[data-track]')!;
	const label = viewer.querySelector<HTMLElement>('[data-position-label]')!;
	const slides = [...track.children] as HTMLElement[];
	let listed: number[] = [];
	let opened = 0;
	let overDialog = false;
	let index = 0;
	let settle = 0;

	const mark = (next: number) => {
		index = next;
		label.textContent = viewer.dataset.position!.replace('{n}', String(index + 1)).replace('{total}', String(listed.length));
	};

	const show = (next: number, behavior: ScrollBehavior) => {
		mark((next + listed.length) % listed.length);
		track.scrollTo({ left: index * track.clientWidth, behavior });
	};
	const step = (by: number) => show(index + by, reducedMotion() ? 'instant' : 'smooth');

	const open = (opener: HTMLElement) => {
		const { left, top, width, height } = opener.getBoundingClientRect();
		overDialog = !!document.querySelector('dialog:modal');
		if (!overDialog) setScrollLocked(true);
		listed = slides.map((_, photo) => photo).filter(isListed);
		slides.forEach((slide, photo) => {
			slide.hidden = !listed.includes(photo);
			const image = slide.querySelector('img')!;
			const clear = () => (image.style.backgroundImage = '');
			image.style.backgroundImage = `url("${thumb(photo).currentSrc}")`;
			image.decode().then(clear, clear);
		});
		viewer.showModal();
		viewer.style.transformOrigin = `${left + width / 2 - viewer.offsetLeft}px ${top + height / 2 - viewer.offsetTop}px`;
		opened = listed.indexOf(Number(opener.dataset.viewPhoto));
		show(opened, 'instant');
	};

	const close = () => {
		if ('closing' in viewer.dataset) return;
		viewer.dataset.closing = '';
		setTimeout(() => viewer.close(), closeMs);
	};

	for (const opener of openers) opener.addEventListener('click', () => open(opener));
	for (const button of viewer.querySelectorAll<HTMLElement>('[data-step]')) button.addEventListener('click', () => step(Number(button.dataset.step)));
	viewer.querySelector('[data-close]')!.addEventListener('click', close);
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
		if (!overDialog) setScrollLocked(false);
		if (index !== opened) onLeave(listed[index]);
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
