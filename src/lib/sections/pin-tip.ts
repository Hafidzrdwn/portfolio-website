const openBar = () => document.querySelector<HTMLElement>('[data-bar][aria-expanded="true"]');
const panelOf = (bar: HTMLElement) => bar.closest<HTMLElement>('[data-timeline-panel]')!;

function pin(bar: HTMLElement) {
	bar.setAttribute('aria-expanded', 'true');
	panelOf(bar).dataset.pinned = '';
}

function unpin(bar: HTMLElement) {
	bar.setAttribute('aria-expanded', 'false');
	delete panelOf(bar).dataset.pinned;
}

function dismiss(bar: HTMLElement) {
	unpin(bar);
	bar.focus({ preventScroll: true });
	const panel = panelOf(bar);
	panel.dataset.quiet = '';
	const wake = (event: Event) => {
		if (event.type === 'pointerover' && (event.target as Element).closest('[data-bar], [data-tip]')) return;
		delete panel.dataset.quiet;
		waking.abort();
	};
	const waking = new AbortController();
	for (const type of ['pointerover', 'focusin']) document.addEventListener(type, wake, { signal: waking.signal });
}

export function initPinnedTips() {
	document.addEventListener('click', ({ target }) => {
		if (!(target instanceof Element)) return;
		const open = openBar();
		if (open && target.closest('[data-tip-close]')) return dismiss(open);
		const bar = target.closest<HTMLElement>('[data-bar]');
		if (!bar) return;
		if (open) unpin(open);
		if (bar !== open) pin(bar);
	});
	// iOS sends no click for plain page areas.
	document.addEventListener('pointerup', ({ target }) => {
		const open = openBar();
		if (open && target instanceof Element && !target.closest('[data-bar], [data-tip]')) unpin(open);
	});
	document.addEventListener('keydown', ({ key }) => {
		const open = openBar();
		if (open && key === 'Escape') dismiss(open);
	});
}
