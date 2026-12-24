const slop = 8;
const closeShare = 0.35;
const flickSpeed = 0.5;
const closeMs = { min: 120, max: 300 };

// Pulls a bottom sheet down with the finger. The handle always pulls, the scrolling body only from its top.
export function initSheetDrag(sheet: HTMLDialogElement, handle: HTMLElement, body: HTMLElement) {
	let start: { x: number; y: number } | undefined;
	let grabbedAt = 0;
	let pulled = 0;
	let speed = 0;
	let last = { y: 0, time: 0 };

	const place = (y: number) => {
		pulled = Math.max(0, y);
		sheet.style.translate = `0 ${pulled}px`;
		sheet.style.setProperty('--shown', String(1 - pulled / sheet.offsetHeight));
	};
	const dragging = () => 'dragging' in sheet.dataset;

	sheet.addEventListener(
		'touchstart',
		({ touches, target }) => {
			if (dragging()) return;
			const [touch] = touches;
			const pullable = touches.length === 1 && (handle.contains(target as Node) || !body.contains(target as Node) || body.scrollTop <= 0);
			start = pullable ? { x: touch.clientX, y: touch.clientY } : undefined;
		},
		{ passive: true },
	);
	sheet.addEventListener(
		'touchmove',
		(event) => {
			if (!start) return;
			const { clientX, clientY } = event.touches[0];
			const [dx, dy] = [clientX - start.x, clientY - start.y];
			if (!dragging()) {
				// Safari lets go of a pull only when its very first move is claimed.
				if (dy > 0 && dy >= Math.abs(dx)) event.preventDefault();
				if (Math.hypot(dx, dy) < slop) return;
				// Sideways or upwards belongs to the content.
				if (dy < Math.abs(dx)) return (start = undefined);
				// A sheet still sliding is caught where it is.
				const offset = parseFloat(getComputedStyle(sheet).translate.split(' ')[1] ?? '0');
				grabbedAt = offset - dy;
				last = { y: clientY, time: event.timeStamp };
				speed = 0;
				sheet.dataset.dragging = '';
			}
			event.preventDefault();
			const elapsed = event.timeStamp - last.time;
			if (elapsed > 0) speed = 0.6 * ((clientY - last.y) / elapsed) + 0.4 * speed;
			last = { y: clientY, time: event.timeStamp };
			place(grabbedAt + dy);
		},
		{ passive: false },
	);

	const release = (event: TouchEvent) => {
		start = undefined;
		if (!dragging()) return;
		// A finger that rested before lifting is not a flick.
		if (event.timeStamp - last.time > 80) speed = 0;
		const closing = event.type === 'touchend' && speed > -flickSpeed && (pulled > sheet.offsetHeight * closeShare || speed > flickSpeed);
		delete sheet.dataset.dragging;
		sheet.style.translate = '';
		if (!closing) return sheet.style.removeProperty('--shown');
		const left = (sheet.offsetHeight - pulled) / Math.max(speed, 0.01);
		sheet.style.transitionDuration = `${Math.min(closeMs.max, Math.max(closeMs.min, left))}ms`;
		sheet.close();
	};
	for (const type of ['touchend', 'touchcancel'] as const) sheet.addEventListener(type, release);

	return function reset() {
		sheet.style.removeProperty('--shown');
		sheet.style.transitionDuration = '';
	};
}
