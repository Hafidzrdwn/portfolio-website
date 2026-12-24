import { navigate } from 'astro:transitions/client';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { closeLogin, playLogin } from './lab-login';
import { switchOffLab } from './lab-switch-off';
import { clearMotion, enterLab } from './lab-zoom-motion';
import { jumpTo, lazySections, renderNow } from '@/lib/site/scroll';
import { captureScrollAnchor, restoreScrollAnchor, type ScrollAnchor } from '@/lib/site/scroll-anchor';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const typingDevice = matchMedia('(width >= 64rem) and (pointer: fine)');
const isLab = (url: URL) => /^(\/id)?\/playground\/?$/.test(url.pathname);
const findTeaser = () => document.querySelector<HTMLElement>('[data-lab-teaser]');

type Trip = { to: 'lab' | 'home'; style: 'lab' | 'home' | 'fade' };

let trip: Trip | undefined;
// Where the teaser sat on screen when the reader left, so the way back ends in the same place.
let teaserTop: number | undefined;
// Set when the reader left from the nav with the teaser out of sight, the way back then ends where they were reading.
let leftAt: ScrollAnchor | undefined;
let swipedByBrowser = false;

function isOnScreen(element: HTMLElement) {
	const { top, bottom } = element.getBoundingClientRect();
	return bottom > 0 && top < innerHeight;
}

function returnToPlace() {
	const teaser = findTeaser();
	if (!teaser) return;
	renderNow(lazySections());
	if (leftAt) return restoreScrollAnchor(leftAt);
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
	if (to === 'home') document.querySelector<HTMLElement>(leftAt ? '[data-spy-link="playground"]' : '[data-lab-open]')?.focus({ preventScroll: true });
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
			leftAt = visible ? undefined : captureScrollAnchor();
			// The forward button goes straight in, the login belongs to the click.
			if (visible && started.style === 'lab' && navigationType !== 'traverse') {
				preparation.loader = async () => {
					await Promise.all([loader(), playLogin(teaser)]);
				};
			}
		}
		// A name of its own keeps the lab apart from the home page, so it can go out over it.
		if (started.style === 'home') root.style.viewTransitionName = 'lab-page';
		root.dataset.labTrip = started.style;
	});

	document.addEventListener('astro:before-swap', (event) => {
		if (!trip) return;
		const current = trip;
		const { newDocument, viewTransition } = event as TransitionBeforeSwapEvent;
		newDocument.documentElement.dataset.labTrip = current.style;
		if (current.style !== 'fade' && 'startViewTransition' in document) viewTransition.ready.then(current.to === 'lab' ? enterLab : switchOffLab).catch(() => {});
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
		returnToPlace();
	});
}
