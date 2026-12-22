import { navigate } from 'astro:transitions/client';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { closeLogin, playLogin } from './lab-login';
import { meltLab } from './lab-melt';
import { clearMotion, enterLab } from './lab-zoom-motion';
import { jumpTo } from './scroll';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const typingDevice = matchMedia('(width >= 64rem) and (pointer: fine)');
const isLab = (url: URL) => /^(\/id)?\/playground\/?$/.test(url.pathname);
const findTeaser = () => document.querySelector<HTMLElement>('[data-lab-teaser]');

type Trip = { to: 'lab' | 'home'; style: 'lab' | 'home' | 'fade' };

let trip: Trip | undefined;
// Where the teaser sat on screen when the reader left, so the way back ends in the same place.
let teaserTop: number | undefined;
let swipedByBrowser = false;

function isOnScreen(element: HTMLElement) {
	const { top, bottom } = element.getBoundingClientRect();
	return bottom > 0 && top < innerHeight;
}

function scrollToTeaser() {
	const teaser = findTeaser();
	if (!teaser) return;
	// A lazy section is an empty box of a guessed height until it comes close, which would move the page after the scroll. So all of them render now, and stay rendered because Firefox scrolls away when they turn lazy again. The containment is the one lazy sections have.
	for (const section of document.querySelectorAll<HTMLElement>('.render-lazy')) Object.assign(section.style, { contentVisibility: 'visible', contain: 'content' });
	const { top, height } = teaser.getBoundingClientRect();
	jumpTo(scrollY + top - (teaserTop ?? (innerHeight - height) / 2));
}

function endTrip() {
	trip = undefined;
	clearMotion();
	closeLogin();
	document.documentElement.style.removeProperty('view-transition-name');
	delete document.documentElement.dataset.labTrip;
}

function focusArrival(to: Trip['to']) {
	if (to === 'home') document.querySelector<HTMLElement>('[data-lab-open]')?.focus({ preventScroll: true });
	else if (typingDevice.matches) document.querySelector<HTMLElement>('[data-lab-search]')?.focus({ preventScroll: true });
}

function leaveOnEscape(event: KeyboardEvent) {
	const home = document.querySelector<HTMLAnchorElement>('[data-lab-home]');
	if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !home || trip) return;
	if (document.querySelector('dialog[open], [data-lab-floating]') || (event.target instanceof HTMLInputElement && event.target.value)) return;
	navigate(home.href);
}

export function initLabZoom() {
	const root = document.documentElement;
	addEventListener('popstate', ({ hasUAVisualTransition }) => (swipedByBrowser = hasUAVisualTransition), { capture: true });
	document.addEventListener('keydown', leaveOnEscape);

	document.addEventListener('astro:before-preparation', (event) => {
		const preparation = event as TransitionBeforePreparationEvent;
		const { from, to, navigationType, signal, loader } = preparation;
		endTrip();
		if (isLab(from) === isLab(to)) return;
		const started: Trip = { to: isLab(to) ? 'lab' : 'home', style: isLab(to) ? 'lab' : 'home' };
		// A swipe back already shows the browser's own page slide.
		if (reducedMotion.matches || (navigationType === 'traverse' && swipedByBrowser)) started.style = 'fade';
		trip = started;
		signal.addEventListener('abort', () => trip === started && endTrip());
		if (started.to === 'lab') {
			const teaser = findTeaser();
			const visible = teaser && isOnScreen(teaser);
			teaserTop = visible ? teaser.getBoundingClientRect().top : undefined;
			// The forward button goes straight in, the login belongs to the click.
			if (visible && started.style === 'lab' && navigationType !== 'traverse') {
				preparation.loader = async () => {
					await Promise.all([loader(), playLogin(teaser)]);
				};
			}
		}
		// A name of its own keeps the lab apart from the home page, so it can melt over it.
		if (started.style === 'home') root.style.viewTransitionName = 'lab-page';
		root.dataset.labTrip = started.style;
	});

	document.addEventListener('astro:before-swap', (event) => {
		if (!trip) return;
		const current = trip;
		const { newDocument, viewTransition } = event as TransitionBeforeSwapEvent;
		newDocument.documentElement.dataset.labTrip = current.style;
		if (current.style !== 'fade' && 'startViewTransition' in document) viewTransition.ready.then(current.to === 'lab' ? enterLab : meltLab).catch(() => {});
		viewTransition.finished
			.catch(() => {})
			.then(() => {
				if (trip !== current) return;
				endTrip();
				focusArrival(current.to);
			});
	});

	document.addEventListener('astro:after-swap', () => {
		if (trip?.to !== 'home') return;
		scrollToTeaser();
	});
}
