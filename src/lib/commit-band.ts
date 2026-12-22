import { distanceToSegment, near, random, readShades, shades, type Point } from './commit-cells';

// The footer wordmark is a year of commits: it fills once from the left, a "today" column passes every few seconds, and the pointer paints cells. Mirrors the design's commit-type shader.
export type CommitBand = {
	width: number;
	height: number;
	cell: number;
	step: number;
	radius: number;
	brush: number;
	density: { light: number; dark: number };
};

const revealMs = 1600;
const revealDensity = 0.22;
const waveMs = 1200;
const waveEveryMs = 6000;
const fadeMs = 600;
const trail = 0.4;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The fill plays once per visit, not again after a language switch.
let filled = false;

const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

function mount(host: HTMLElement) {
	const { width, height, cell, step, radius, brush, density }: CommitBand = JSON.parse(host.dataset.commitBand!);
	const canvas = host.querySelector('canvas')!;
	const context = canvas.getContext('2d')!;
	const rows = Math.ceil(height / step);
	const cells = Array.from({ length: Math.ceil(width / step) * rows }, (_, index) => {
		const [column, row] = [Math.floor(index / rows), index % rows];
		const seed = column * 1000 + row;
		return { x: (column + 0.5) * step, y: (row + 0.5) * step, rarity: random(seed), level: random(seed + 0.73) * 0.75 + 0.25, grain: random(seed + 0.97), heat: 0 };
	});

	let colors: string[] = [];
	let commits = density.light;
	let fillStart = 0;
	let waveStart = 0;
	let pointer: Point | undefined;
	let lastPointer: Point | undefined;
	let frame = 0;
	let lastFrame = 0;
	let waves = 0;

	function draw(now: number) {
		const cooled = lastFrame ? (now - lastFrame) / fadeMs : 0;
		lastFrame = now;
		const filling = fillStart > 0;
		const front = filled ? width : filling ? easeInOut(Math.min((now - fillStart) / revealMs, 1)) * width : -step * 4;
		const waveX = waveStart ? ((now - waveStart) / waveMs) * (width + step * 6) - step * 3 : undefined;
		const scale = canvas.width / width;
		let warm = false;

		context.setTransform(scale, 0, 0, scale, 0, 0);
		context.clearRect(0, 0, width, height);
		for (const spot of cells) {
			spot.heat = Math.max(0, spot.heat - cooled);
			const wave = waveX === undefined ? 0 : near(step * 0.5, step * 2.5, Math.abs(spot.x - waveX)) * (0.45 + 0.4 * spot.grain);
			const tip = filling ? near(0, step * 4, Math.abs(spot.x - front)) * (0.6 + 0.4 * spot.grain) : 0;
			const painted = pointer ? near(brush * 0.35, brush, distanceToSegment(spot, lastPointer ?? pointer, pointer)) * (0.55 + 0.45 * spot.grain) : 0;
			spot.heat = Math.max(spot.heat, wave * trail, painted);
			if (filling && spot.x <= front && spot.rarity < revealDensity) spot.heat = Math.max(spot.heat, spot.level);
			warm ||= spot.heat > 0;

			const commit = spot.x <= front && spot.rarity < commits ? spot.level : 0;
			const level = Math.max(commit, wave, tip, spot.heat);
			if (level <= 0) continue;
			context.globalAlpha = commit ? 1 : Math.min(level * 4, 1);
			context.fillStyle = colors[Math.round(level * shades)];
			context.beginPath();
			context.roundRect(spot.x - step / 2, spot.y - step / 2, cell, cell, radius);
			context.fill();
		}

		lastPointer = pointer;
		if (filling && now - fillStart >= revealMs) {
			filled = true;
			fillStart = 0;
		}
		if (waveStart && now - waveStart >= waveMs) waveStart = 0;
		frame = warm || pointer || fillStart || waveStart ? requestAnimationFrame(draw) : 0;
		if (!frame) lastFrame = 0;
	}

	const wake = () => (frame ||= requestAnimationFrame(draw));

	function repaint() {
		const ratio = Math.min(devicePixelRatio, 2);
		const size = [Math.round(host.clientWidth * ratio), Math.round(host.clientHeight * ratio)];
		if (!size[0]) return;
		if (canvas.width !== size[0] || canvas.height !== size[1]) [canvas.width, canvas.height] = size;
		colors = readShades();
		commits = density[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
		cancelAnimationFrame(frame);
		draw(performance.now());
	}

	function show(visible: boolean) {
		clearInterval(waves);
		if (!visible || reducedMotion.matches) return;
		if (!filled && !fillStart) {
			fillStart = performance.now();
			wake();
		}
		waves = window.setInterval(() => {
			if (document.hidden || fillStart) return;
			waveStart = performance.now();
			wake();
		}, waveEveryMs);
	}

	function paint(event: PointerEvent) {
		if (reducedMotion.matches || !filled) return;
		const box = host.getBoundingClientRect();
		pointer = { x: ((event.clientX - box.left) / box.width) * width, y: ((event.clientY - box.top) / box.height) * height };
		lastPointer ??= pointer;
		wake();
	}
	const lift = () => (pointer = lastPointer = undefined);

	host.addEventListener('pointerdown', paint);
	host.addEventListener('pointermove', paint);
	for (const end of ['pointerleave', 'pointercancel']) host.addEventListener(end, lift);

	const sizes = new ResizeObserver(repaint);
	const sight = new IntersectionObserver((entries) => show(entries.at(-1)!.isIntersecting), { threshold: 0.3 });
	const theme = new MutationObserver(repaint);
	repaint();
	sizes.observe(host);
	sight.observe(host);
	theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

	return () => {
		for (const observer of [sizes, sight, theme]) observer.disconnect();
		clearInterval(waves);
		cancelAnimationFrame(frame);
	};
}

export function initCommitBand() {
	let unmounts: (() => void)[] = [];
	const connect = () => {
		unmounts.forEach((unmount) => unmount());
		filled ||= reducedMotion.matches;
		unmounts = [...document.querySelectorAll<HTMLElement>('[data-commit-band]')].map(mount);
	};
	connect();
	// Before the swap is shown, so the band never blinks empty.
	document.addEventListener('astro:after-swap', connect);
}
