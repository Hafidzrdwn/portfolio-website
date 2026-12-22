import { navigate } from 'astro:transitions/client';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { isPlainClick, jumpTo, lazySections, renderNow } from './scroll';

const storageKey = 'lang';
// The switch slides its pill to the choice before the page swaps, so the swap finds it already settled.
const slideMs = 220;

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

// Browsers start rendering a lazy section up to about one and a half screens away, so two screens covers all that would still change height.
function nearbySections() {
	return lazySections().flatMap((section, index) => {
		const { top, bottom } = section.getBoundingClientRect();
		return bottom > -2 * innerHeight && top < 3 * innerHeight ? index : [];
	});
}

function restoreScrollAnchor(anchor: ScrollAnchor) {
	let top = 'top' in anchor ? anchor.top : document.documentElement.scrollHeight;
	const section = 'selector' in anchor ? document.querySelector<HTMLElement>(anchor.selector) : null;
	if (section && 'progress' in anchor) {
		const rect = section.getBoundingClientRect();
		top = scrollY + rect.top + anchor.progress * rect.height;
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

let warmed: { href: string; page: Promise<Document | undefined> } | undefined;

async function loadPage(href: string) {
	try {
		const response = await fetch(href);
		if (!response.ok) return;
		const page = new DOMParser().parseFromString(await response.text(), 'text/html');
		for (const element of page.querySelectorAll('noscript')) element.remove();
		return page;
	} catch {}
}

// The other language is fetched and parsed as soon as a pointer or focus reaches a language control, so choosing it swaps at once.
function warmOtherLanguage(event: Event) {
	if (!(event.target as Element).closest?.('a[hreflang], [data-select="language"]')) return;
	const other = document.querySelector<HTMLAnchorElement>('a[hreflang]:not([aria-current])');
	if (other && warmed?.href !== other.href) warmed = { href: other.href, page: loadPage(other.href) };
}

// Marks the choice on the header switch. Animated when the switch itself was clicked, instant when the footer select chose.
function showChoice(lang: string, animate: boolean) {
	const group = document.querySelector<HTMLElement>('[data-lang-switch]');
	if (!group) return;
	if (!animate) group.dataset.instant = '';
	const links = [...group.querySelectorAll<HTMLAnchorElement>('a[hreflang]')];
	for (const link of links) {
		if (link.hreflang === lang) link.setAttribute('aria-current', 'page');
		else link.removeAttribute('aria-current');
	}
	const pill = group.querySelector<HTMLElement>('[data-lang-pill]');
	if (pill) pill.style.translate = `${links.findIndex((link) => link.hreflang === lang) * 100}% 0`;
}

export function initLanguage() {
	const root = document.documentElement;
	let anchor: ScrollAnchor | undefined;
	let nearby: number[] = [];
	let refocus: string | undefined;

	document.addEventListener('pointerover', warmOtherLanguage, { passive: true });
	document.addEventListener('focusin', warmOtherLanguage);

	document.addEventListener(
		'click',
		(event) => {
			const link = (event.target as Element).closest<HTMLAnchorElement>('a[hreflang]');
			if (!link || !isPlainClick(event)) return;
			event.preventDefault();
			if (link.hasAttribute('aria-current')) return;
			saveLanguage(link.hreflang);
			showChoice(link.hreflang, true);
			setTimeout(() => navigate(link.href), slideMs);
		},
		{ capture: true },
	);

	document.addEventListener('select-change', (event) => {
		const { value, href } = (event as CustomEvent<{ value: string; href?: string }>).detail;
		if (!(event.target as Element).matches('[data-select="language"]') || !href) return;
		saveLanguage(value);
		showChoice(value, false);
		navigate(href);
	});

	document.addEventListener('astro:before-preparation', (event) => {
		const preparation = event as TransitionBeforePreparationEvent;
		const { from, to } = preparation;
		if (localeOf(from) === localeOf(to)) return;
		const ready = warmed?.href === to.href ? warmed.page : undefined;
		warmed = undefined;
		if (ready) {
			const fetchPage = preparation.loader;
			preparation.loader = async () => {
				const page = await ready;
				if (page) preparation.newDocument = page;
				else await fetchPage();
			};
		}
		anchor = captureScrollAnchor();
		nearby = nearbySections();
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
		renderNow(lazySections().filter((_, index) => nearby.includes(index)));
		restoreScrollAnchor(anchor);
		if (refocus) document.querySelector<HTMLElement>(refocus)?.focus({ preventScroll: true });
		anchor = refocus = undefined;
	});
}
