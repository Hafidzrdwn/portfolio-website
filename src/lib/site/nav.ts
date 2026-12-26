import { isGliding } from './scroll';

const floatAfter = 24;
const hideAfter = 320;
const scrollNoise = 6;
const dockFreeEnd = 60;
const dockGap = 12;
const spyLine = 0.35;
const cvDoneMs = 1800;
const handheld = '(width < 64rem)';
const inviteAfter = 'projects';

type Spy = { root: HTMLElement; pill: HTMLElement; links: HTMLAnchorElement[]; hoverOnly: boolean; hovered?: HTMLAnchorElement };

let header: HTMLElement | null = null;
let dock: HTMLElement | null = null;
let dockClear: HTMLElement | null = null;
let spies: Spy[] = [];
let sections: HTMLElement[] = [];
let hidden = false;
let readerScrolls = false;
let lastY = 0;
let frame = 0;

function measurePill({ links, hoverOnly, hovered }: Spy, active: string | undefined) {
	const target = hovered ?? (hoverOnly ? undefined : links.find((link) => link.dataset.spyLink === active));
	return target && { left: target.offsetLeft, width: target.offsetWidth };
}

function placePill({ pill, links }: Spy, active: string | undefined, spot: ReturnType<typeof measurePill>) {
	for (const link of links) {
		if (link.dataset.spyLink === active) link.setAttribute('aria-current', 'location');
		else link.removeAttribute('aria-current');
	}
	if (!spot) {
		pill.style.opacity = '0';
		return;
	}
	if (pill.style.opacity !== '1') {
		pill.style.transitionProperty = 'opacity';
		requestAnimationFrame(() => pill.style.removeProperty('transition-property'));
	}
	pill.style.translate = `${spot.left}px 0`;
	pill.style.width = `${spot.width}px`;
	pill.style.opacity = '1';
}

function movePill(spy: Spy) {
	const active = activeSection();
	placePill(spy, active, measurePill(spy, active));
}

function activeSection() {
	const line = innerHeight * spyLine;
	return sections.findLast((section) => section.getBoundingClientRect().top <= line)?.id;
}

const chromeHasFocus = () => !!(header?.querySelector(':focus-visible') || dock?.querySelector(':focus-visible'));

const coversHero = () => !!dock && !!dockClear && dockClear.getBoundingClientRect().bottom > dock.offsetTop - dockGap;

function update() {
	const y = scrollY;
	const delta = y - lastY;
	if (Math.abs(delta) > scrollNoise) {
		if (readerScrolls && !isGliding()) hidden = delta > 0 && y > hideAfter && !chromeHasFocus();
		lastY = y;
	}
	if (y <= floatAfter || chromeHasFocus()) hidden = false;
	const atEnd = document.documentElement.scrollHeight - innerHeight - y < dockFreeEnd;
	const dockWaits = (atEnd || coversHero()) && !chromeHasFocus();
	const active = activeSection();
	const spots = spies.map((spy) => measurePill(spy, active));
	header?.toggleAttribute('data-floating', y > floatAfter);
	header?.toggleAttribute('data-hidden', hidden);
	dock?.toggleAttribute('data-hidden', hidden || dockWaits);
	const order = sections.map(({ id }) => id);
	const invites = order.includes(inviteAfter) && order.indexOf(active ?? '') > order.indexOf(inviteAfter);
	for (const element of [header, dock]) element?.toggleAttribute('data-invite', invites);
	spies.forEach((spy, index) => placePill(spy, active, spots[index]));
}

function requestUpdate() {
	if (!frame) frame = requestAnimationFrame(() => {
		frame = 0;
		update();
	});
}

function connect() {
	header = document.querySelector('[data-site-nav]');
	dock = document.querySelector('[data-site-dock]');
	dockClear = document.querySelector('[data-dock-clear]');
	spies = [...document.querySelectorAll<HTMLElement>('[data-spy]')].map((root) => ({
		root,
		pill: root.querySelector<HTMLElement>('[data-spy-pill]')!,
		links: [...root.querySelectorAll<HTMLAnchorElement>('[data-spy-link]')],
		hoverOnly: root.dataset.spy === 'hover',
	}));
	sections = [...document.querySelectorAll<HTMLElement>('main > section[id]')];
	for (const spy of spies) {
		spy.root.addEventListener('pointerover', (event) => {
			const link = (event.target as Element).closest<HTMLAnchorElement>('[data-spy-link]');
			if (!link || event.pointerType === 'touch') return;
			spy.hovered = link;
			movePill(spy);
		});
		spy.root.addEventListener('pointerleave', () => {
			spy.hovered = undefined;
			movePill(spy);
		});
	}

	const chrome = [header, dock].filter((element): element is HTMLElement => !!element);
	for (const element of chrome) element.dataset.instant = '';
	lastY = scrollY;
	readerScrolls = false;
	if ('langSwitching' in document.documentElement.dataset && matchMedia(handheld).matches) hidden = true;
	update();
	requestAnimationFrame(() => requestAnimationFrame(() => chrome.forEach((element) => delete element.dataset.instant)));
}

function confirmDownload(event: Event) {
	const button = (event.target as Element).closest<HTMLElement>('[data-cv]');
	if (!button) return;
	button.dataset.done = '';
	setTimeout(() => delete button.dataset.done, cvDoneMs);
}

export function initNav() {
	addEventListener('scroll', requestUpdate, { passive: true });
	for (const input of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(input, () => (readerScrolls = true), { passive: true });
	addEventListener('resize', requestUpdate, { passive: true });
	document.addEventListener('focusin', requestUpdate);
	document.addEventListener('click', confirmDownload);
	document.fonts.ready.then(requestUpdate);
	document.addEventListener('astro:after-swap', connect);
	connect();
}
