import { navigate } from 'astro:transitions/client';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { clearZoom, zoomLab } from './lab-zoom-motion';
import { holdInPlace, jumpTo } from './scroll';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const typingDevice = matchMedia('(width >= 64rem) and (pointer: fine)');
// Sections above the teaser can still change height in the first frames after a swap.
const settleMs = 300;
const isLab = (url: URL) => /^(\/id)?\/playground\/?$/.test(url.pathname);
const findTeaser = () => document.querySelector<HTMLElement>('[data-lab-teaser]');

type Trip = { to: 'lab' | 'home'; style: 'lab' | 'home' | 'fade' };

let trip: Trip | undefined;
// Where the teaser sat on screen when the reader left, so the way back ends in the same place.
let teaserTop: number | undefined;
let swipedByBrowser = false;

function nameTeaser() {
	const teaser = findTeaser();
	if (!teaser) return;
	const { top, bottom } = teaser.getBoundingClientRect();
	if (bottom > 0 && top < innerHeight) teaser.style.viewTransitionName = 'lab-teaser';
}

function scrollToTeaser() {
	const teaser = findTeaser();
	const section = teaser?.closest('section');
	if (!teaser || !section) return;
	// Offscreen sections only hold a placeholder height, so the ones around the teaser render now. They stay rendered, Firefox scrolls away when they turn lazy again.
	for (const element of [section.previousElementSibling, section, section.nextElementSibling]) if (element instanceof HTMLElement) element.style.contentVisibility = 'visible';
	const { top, height } = teaser.getBoundingClientRect();
	jumpTo(scrollY + top - (teaserTop ?? (innerHeight - height) / 2));
	holdInPlace(teaser, settleMs);
}

function endTrip() {
	trip = undefined;
	clearZoom();
	delete document.documentElement.dataset.labTrip;
	findTeaser()?.style.removeProperty('view-transition-name');
}

function focusArrival(to: Trip['to']) {
	if (to === 'home') document.querySelector<HTMLElement>('[data-lab-open]')?.focus({ preventScroll: true });
	else if (typingDevice.matches) document.querySelector<HTMLElement>('[data-lab-search]')?.focus({ preventScroll: true });
}

function leaveOnEscape(event: KeyboardEvent) {
	const home = document.querySelector<HTMLAnchorElement>('[data-lab-home]');
	if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !home || trip) return;
	if (document.querySelector('dialog[open]') || (event.target instanceof HTMLInputElement && event.target.value)) return;
	navigate(home.href);
}

export function initLabZoom() {
	const root = document.documentElement;
	addEventListener('popstate', ({ hasUAVisualTransition }) => (swipedByBrowser = hasUAVisualTransition), { capture: true });
	document.addEventListener('keydown', leaveOnEscape);

	document.addEventListener('astro:before-preparation', (event) => {
		const { from, to, navigationType, signal } = event as TransitionBeforePreparationEvent;
		endTrip();
		if (isLab(from) === isLab(to)) return;
		const started: Trip = { to: isLab(to) ? 'lab' : 'home', style: isLab(to) ? 'lab' : 'home' };
		// A swipe back already shows the browser's own page slide.
		if (reducedMotion.matches || (navigationType === 'traverse' && swipedByBrowser)) started.style = 'fade';
		trip = started;
		signal.addEventListener('abort', () => trip === started && endTrip());
		if (started.to === 'lab') {
			teaserTop = findTeaser()?.getBoundingClientRect().top;
			if (started.style === 'lab') nameTeaser();
		}
		root.dataset.labTrip = started.style;
	});

	document.addEventListener('astro:before-swap', (event) => {
		if (!trip) return;
		const current = trip;
		const { newDocument, viewTransition } = event as TransitionBeforeSwapEvent;
		newDocument.documentElement.dataset.labTrip = current.style;
		if (current.style !== 'fade' && 'startViewTransition' in document) viewTransition.ready.then(() => zoomLab(current.to)).catch(() => {});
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
		if (trip.style === 'home') nameTeaser();
	});
}
