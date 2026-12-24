import { draw } from './lab-zoom-motion';

// The way home: the lab goes out like an old screen, flat to a beam of light over the terminal on the home page, then gone. Only snapshots move and scale, which stays smooth in Firefox.
const switchOffMs = 640;
const beamHeight = 7;
const collapse = 'cubic-bezier(0.6, 0, 0.15, 1)';
const vanish = 'cubic-bezier(0.6, 0, 0.8, 0.4)';

function beamPlace() {
	const box = document.querySelector('[data-lab-teaser]')?.getBoundingClientRect();
	const middle = box && box.top + box.height / 2;
	if (!box || !middle || middle < 0 || middle > innerHeight) return { x: 0, y: 0, width: 0.8 };
	return { x: box.left + box.width / 2 - innerWidth / 2, y: middle - innerHeight / 2, width: box.width / innerWidth };
}

export function switchOffLab() {
	const { x, y, width } = beamPlace();
	const place = `translate(${x}px, ${y}px)`;
	const thin = beamHeight / innerHeight;
	const timing = { duration: switchOffMs };
	draw('group(lab-page)', { transform: ['translate(0, 0) scale(1, 1)', `${place} scale(${width}, ${thin})`, `${place} scale(0, ${thin})`], offset: [0, 0.68, 1], easing: [collapse, vanish] }, timing);
	// The page burns out into the glow that lies behind it.
	draw('old(lab-page)', { opacity: [1, 1, 0, 0], offset: [0, 0.14, 0.42, 1] }, timing);
	// The home page waits in the dark until the beam is out.
	draw('new(root)', { opacity: [0.4, 0.55, 1], offset: [0, 0.55, 1] }, timing);
}
