import { canvasScale } from './lab-window-motion';

const dragFrom = 3;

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
