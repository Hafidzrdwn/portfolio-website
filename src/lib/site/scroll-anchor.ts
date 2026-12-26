import { jumpTo, lazySections } from './scroll';

export type ScrollAnchor = { selector: string; progress: number } | { atBottom: true } | { top: number };

export function captureScrollAnchor(): ScrollAnchor {
	if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) return { atBottom: true };
	const sections = [...document.querySelectorAll<HTMLElement>('section[id], footer')];
	const current = sections.findLast((section) => section.getBoundingClientRect().top <= 0);
	if (!current) return { top: scrollY };
	const { top, height } = current.getBoundingClientRect();
	return { selector: current.id ? `#${current.id}` : 'footer', progress: -top / height };
}

export function nearbySections() {
	return lazySections().flatMap((section, index) => {
		const { top, bottom } = section.getBoundingClientRect();
		return bottom > -2 * innerHeight && top < 3 * innerHeight ? index : [];
	});
}

export function restoreScrollAnchor(anchor: ScrollAnchor) {
	let top = 'top' in anchor ? anchor.top : document.documentElement.scrollHeight;
	const section = 'selector' in anchor ? document.querySelector<HTMLElement>(anchor.selector) : null;
	if (section && 'progress' in anchor) {
		const rect = section.getBoundingClientRect();
		top = scrollY + rect.top + anchor.progress * rect.height;
	}
	jumpTo(top);
}
