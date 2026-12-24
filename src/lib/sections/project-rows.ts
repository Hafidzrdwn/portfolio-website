import { holdInPlace } from '@/lib/site/scroll';

const flightMs = 420;
const easeOut = 'ease-out';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const flights = new WeakMap<HTMLElement, Animation>();

// The thumbnail grows into the preview. A copy makes the trip, because the preview itself is clipped by the unfolding case.
function fly(row: HTMLElement, opening: boolean) {
	row.dataset.flying = opening ? 'open' : 'close';
	const running = flights.get(row);
	if (running) return running.reverse();

	const stage = row.querySelector<HTMLElement>('[data-case]')!;
	const thumb = row.querySelector<HTMLImageElement>('[data-thumb]')!;
	const preview = row.querySelector<HTMLImageElement>('[data-preview]')!;
	const [stageBox, small, large] = [stage, thumb, preview].map((element) => element.getBoundingClientRect());
	const scale = small.width / large.width;
	const dx = small.x + small.width / 2 - (large.x + large.width / 2);
	const dy = small.y + small.height / 2 - (large.y + large.height / 2);

	const copy = preview.cloneNode() as HTMLImageElement;
	copy.removeAttribute('data-preview');
	Object.assign(copy.style, {
		position: 'absolute',
		zIndex: '10',
		left: `${large.x - stageBox.x}px`,
		top: `${large.y - stageBox.y}px`,
		width: `${large.width}px`,
		height: `${large.height}px`,
		maxWidth: 'none',
		opacity: '1',
		// The large file may still be loading on the first open.
		background: `url("${thumb.currentSrc}") center / cover`,
	});
	stage.append(copy);

	const atThumb = { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, rotate: '0deg', borderRadius: `${6 / scale}px`, boxShadow: '0 14px 30px #0d0d0d00' };
	const midway = { rotate: '-2deg', boxShadow: '0 14px 30px #0d0d0d26', offset: 0.45 };
	const atPreview = { transform: 'none', rotate: '0deg', borderRadius: '12px', boxShadow: '0 14px 30px #0d0d0d00' };
	const path = opening ? [atThumb, midway, atPreview] : [atPreview, midway, atThumb];
	const flight = copy.animate(path, { duration: flightMs, easing: easeOut, fill: 'both' });
	flights.set(row, flight);
	flight.onfinish = () => {
		copy.remove();
		flights.delete(row);
		delete row.dataset.flying;
	};
}

function setOpen(row: HTMLElement, open: boolean) {
	if (!reducedMotion.matches && !row.hidden) fly(row, open);
	row.toggleAttribute('data-open', open);
	row.querySelector('[data-toggle-project]')!.setAttribute('aria-expanded', String(open));
}

const openedRow = (list: HTMLElement) => list.querySelector<HTMLElement>('[data-row][data-open]');

// Opens a row the reader did not click, so it may be off the screen and is scrolled to once the rows have settled.
export function openProjectRow(list: HTMLElement, row: HTMLElement) {
	const opened = openedRow(list);
	if (opened && opened !== row) setOpen(opened, false);
	if (opened !== row) setOpen(row, true);
	setTimeout(() => row.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth' }), flightMs);
}

export function initProjectRows(list: HTMLElement) {
	list.addEventListener('click', (event) => {
		const row = (event.target as Element).closest('[data-toggle-project]')?.closest<HTMLElement>('[data-row]');
		if (!row) return;
		const opened = openedRow(list);
		if (opened === row) return setOpen(row, false);

		// A tall case folding above would pull the clicked row off the screen.
		if (opened && opened.offsetTop < row.offsetTop) holdInPlace(row, flightMs + 50);
		if (opened) setOpen(opened, false);
		setOpen(row, true);
	});
}

export function initProjectFilter(filter: HTMLElement, list: HTMLElement) {
	const pill = filter.querySelector<HTMLElement>('[data-filter-pill]')!;
	const buttons = [...filter.querySelectorAll<HTMLElement>('[data-filter]')];

	const slidePill = (to: HTMLElement) => {
		const from = pill.getBoundingClientRect();
		to.prepend(pill);
		const rest = pill.getBoundingClientRect();
		if (reducedMotion.matches) return;
		pill.animate([{ left: `${from.left - rest.left}px`, right: `${rest.right - from.right}px` }, { left: '0px', right: '0px' }], { duration: 250, easing: easeOut });
	};

	filter.addEventListener('click', (event) => {
		const button = (event.target as Element).closest<HTMLElement>('[data-filter]');
		if (!button || button.contains(pill)) return;
		slidePill(button);
		for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
		for (const row of list.querySelectorAll<HTMLElement>('[data-row]')) {
			const wasHidden = row.hidden;
			row.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== row.dataset.category;
			if (wasHidden && !row.hidden) row.animate({ opacity: [0, 1] }, { duration: 200, easing: 'ease-out' });
		}
	});
}
