import { canvasScale } from './lab-window-motion';

// A click may shake a little without counting as a drag.
const dragFrom = 3;

// Follows a pressed pointer until it lets go, and tells how far it went in lab pixels.
export function hold(event: PointerEvent, move: (x: number, y: number) => void, release: () => void) {
	if (event.button !== 0 || !event.isPrimary) return;
	const grip = event.currentTarget as HTMLElement;
	const scale = canvasScale(grip);
	let dragging = false;
	grip.setPointerCapture(event.pointerId);
	grip.onpointermove = ({ clientX, clientY }) => {
		const [x, y] = [(clientX - event.clientX) / scale, (clientY - event.clientY) / scale];
		dragging ||= Math.hypot(x, y) >= dragFrom;
		if (dragging) move(x, y);
	};
	grip.onlostpointercapture = () => {
		grip.onpointermove = null;
		release();
	};
}
