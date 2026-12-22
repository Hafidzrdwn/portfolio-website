// The peek drifts around a spot in the empty middle of the row instead of sitting under the cursor, so the row stays readable.
const restX = 0.54;
const restAbove = 79;
const drift = { x: 0.15, y: 0.3 };
const catchUp = 0.15;
const frameMs = 1000 / 60;

type Point = { x: number; y: number };

export function initProjectPeek(list: HTMLElement, peek: HTMLElement) {
	const images = [...peek.querySelectorAll<HTMLElement>('[data-peek-image]')];
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	let row: HTMLElement | undefined;
	let at: Point = { x: 0, y: 0 };
	let target: Point = at;
	let frame = 0;
	let last = 0;

	const step = (now: number) => {
		const share = 1 - (1 - catchUp) ** ((now - last) / frameMs);
		last = now;
		at = { x: at.x + (target.x - at.x) * share, y: at.y + (target.y - at.y) * share };
		peek.style.translate = `${at.x}px ${at.y}px`;
		const settled = Math.hypot(target.x - at.x, target.y - at.y) < 0.2;
		frame = settled ? 0 : requestAnimationFrame(step);
	};
	const moveTo = (point: Point) => {
		target = point;
		if (frame) return;
		last = performance.now();
		frame = requestAnimationFrame(step);
	};
	const thumbSpot = (of: HTMLElement): Point => {
		const origin = list.getBoundingClientRect();
		const thumb = of.querySelector('[data-thumb]')!.getBoundingClientRect();
		return { x: thumb.x - origin.x + thumb.width / 2, y: thumb.y - origin.y + thumb.height / 2 };
	};
	const hide = () => {
		row = undefined;
		peek.removeAttribute('data-shown');
	};

	list.addEventListener('pointermove', (event) => {
		const over = (event.target as Element).closest<HTMLElement>('[data-row]');
		if (event.pointerType === 'touch' || reducedMotion.matches || !over || over.hasAttribute('data-open')) return hide();
		if (over !== row) {
			if (!peek.hasAttribute('data-shown')) at = thumbSpot(over);
			row = over;
			peek.setAttribute('data-shown', '');
			for (const image of images) image.toggleAttribute('data-active', image.dataset.peekImage === over.dataset.row);
		}
		const origin = list.getBoundingClientRect();
		const box = over.getBoundingClientRect();
		const middle = box.y + box.height / 2;
		moveTo({
			x: origin.width * restX + (event.clientX - origin.x - origin.width / 2) * drift.x,
			y: middle - origin.y - restAbove + (event.clientY - middle) * drift.y,
		});
	});
	list.addEventListener('pointerleave', () => {
		if (row) moveTo(thumbSpot(row));
		hide();
	});
	list.addEventListener('click', hide);
}
