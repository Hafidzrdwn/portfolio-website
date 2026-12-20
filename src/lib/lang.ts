import { navigate } from 'astro:transitions/client';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { jumpTo } from './scroll';

const storageKey = 'lang';

type ScrollAnchor = { selector: string; progress: number } | { atBottom: true } | { top: number };

const localeOf = (url: URL) => (url.pathname === '/id' || url.pathname.startsWith('/id/') ? 'id' : 'en');

function saveLanguage(lang: string) {
	try {
		localStorage.setItem(storageKey, lang);
	} catch {}
}

// Both languages share one layout but not one height, so the reader keeps their place by section rather than by pixel.
function captureScrollAnchor(): ScrollAnchor {
	if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return { atBottom: true };
	const sections = [...document.querySelectorAll<HTMLElement>('section[id], footer')];
	const current = sections.findLast((section) => section.getBoundingClientRect().top <= 0);
	if (!current) return { top: scrollY };
	const { top, height } = current.getBoundingClientRect();
	return { selector: current.id ? `#${current.id}` : 'footer', progress: -top / height };
}

function restoreScrollAnchor(anchor: ScrollAnchor) {
	let top = 'top' in anchor ? anchor.top : document.documentElement.scrollHeight;
	if ('selector' in anchor) {
		const section = document.querySelector(anchor.selector);
		if (section) {
			const rect = section.getBoundingClientRect();
			top = scrollY + rect.top + anchor.progress * rect.height;
		}
	}
	jumpTo(top);
}

// The new page's images are already cached, eager sync decoding gets them into the incoming snapshot instead of popping in after it.
function decodeVisibleImages(newDocument: Document) {
	for (const image of document.images) {
		const { top, bottom } = image.getBoundingClientRect();
		if (bottom < 0 || top > innerHeight) continue;
		for (const twin of newDocument.querySelectorAll(`img[src="${CSS.escape(image.getAttribute('src') ?? '')}"]`)) {
			twin.setAttribute('loading', 'eager');
			twin.setAttribute('decoding', 'sync');
		}
	}
}

// The swap replaces the control that switched the language, so keyboard focus moves to its copy on the new page.
function focusTwin(focused: Element | null) {
	const select = focused?.closest<HTMLElement>('[data-select]');
	if (select) return `[data-select="${select.dataset.select}"] button`;
	if (focused instanceof HTMLAnchorElement && focused.hreflang) return `a[hreflang="${focused.hreflang}"]`;
}

export function initLanguage() {
	const root = document.documentElement;
	let anchor: ScrollAnchor | undefined;
	let refocus: string | undefined;

	document.addEventListener('click', (event) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>('a[hreflang]');
		if (link) saveLanguage(link.hreflang);
	});

	document.addEventListener('select-change', (event) => {
		const { value, href } = (event as CustomEvent<{ value: string; href?: string }>).detail;
		if (!(event.target as Element).matches('[data-select="language"]') || !href) return;
		saveLanguage(value);
		navigate(href);
	});

	document.addEventListener('astro:before-preparation', (event) => {
		const { from, to } = event as TransitionBeforePreparationEvent;
		if (localeOf(from) === localeOf(to)) return;
		anchor = captureScrollAnchor();
		refocus = focusTwin(document.activeElement);
		root.dataset.langSwitching = '';
	});

	document.addEventListener('astro:before-swap', (event) => {
		if (!anchor) return;
		const { newDocument, viewTransition } = event as TransitionBeforeSwapEvent;
		newDocument.documentElement.dataset.langSwitching = '';
		decodeVisibleImages(newDocument);
		viewTransition.finished.finally(() => delete document.documentElement.dataset.langSwitching);
	});

	document.addEventListener('astro:after-swap', () => {
		if (!anchor) return;
		restoreScrollAnchor(anchor);
		if (refocus) document.querySelector<HTMLElement>(refocus)?.focus({ preventScroll: true });
		anchor = refocus = undefined;
	});
}
