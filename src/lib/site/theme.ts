export const themePreferences = ['light', 'dark', 'system'] as const;
type ThemePreference = (typeof themePreferences)[number];
type Theme = 'light' | 'dark';

const storageKey = 'theme';
const revealMs = 400;
const fadeMs = 200;

const revealEasing = `linear(${Array.from({ length: 17 }, (_, step) => Math.sqrt(1 - (1 - step / 16) ** 1.5).toFixed(3)).join(', ')})`;

const isPreference = (value: unknown): value is ThemePreference => themePreferences.includes(value as ThemePreference);

function readPreference(): ThemePreference {
	try {
		const saved = localStorage.getItem(storageKey);
		if (isPreference(saved)) return saved;
	} catch {}
	return 'light';
}

const barColor = { light: '#ffffff', dark: '#0f0f0f' };

function dressBrowser(page: Document, theme: Theme) {
	page.querySelector('link[rel="icon"]')?.setAttribute('href', `/favicon-${theme}.png`);
	page.querySelector('meta[name="theme-color"]')?.setAttribute('content', barColor[theme]);
}

function savePreference(pref: ThemePreference) {
	try {
		localStorage.setItem(storageKey, pref);
	} catch {}
}

export function initTheme() {
	const root = document.documentElement;
	const systemDark = matchMedia('(prefers-color-scheme: dark)');
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const resolveTheme = (pref: ThemePreference): Theme => (pref === 'system' ? (systemDark.matches ? 'dark' : 'light') : pref);
	const shownTheme = (): Theme => (root.dataset.theme === 'dark' ? 'dark' : 'light');

	let preference = readPreference();
	let target = resolveTheme(preference);
	let origin = { x: innerWidth, y: 0 };
	let running: ViewTransition | undefined;

	async function reveal() {
		const apply = () => {
			root.dataset.theme = target;
			dressBrowser(document, target);
		};
		if (!document.startViewTransition) return apply();

		root.dataset.themeSwitching = '';
		const transition = document.startViewTransition(apply);
		running = transition;
		try {
			await transition.ready;
			const { x, y } = origin;
			const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
			const keyframes = reducedMotion.matches
				? { opacity: [0, 1] }
				: { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] };
			root.animate(keyframes, {
				duration: reducedMotion.matches ? fadeMs : revealMs,
				easing: reducedMotion.matches ? 'ease-out' : revealEasing,
				pseudoElement: '::view-transition-new(root)',
			});
		} catch {}
		await transition.finished.catch(() => {});
		if (running !== transition) return;
		running = undefined;
		delete root.dataset.themeSwitching;
	}

	function settle() {
		if (running || shownTheme() !== target) reveal();
	}

	function syncControls() {
		document.querySelectorAll('[data-theme-toggle]').forEach((button) => button.setAttribute('aria-pressed', String(target === 'dark')));
	}

	function choose(pref: ThemePreference, from: Element) {
		const { left, top, width, height } = from.getBoundingClientRect();
		origin = { x: left + width / 2, y: top + height / 2 };
		preference = pref;
		target = resolveTheme(pref);
		savePreference(pref);
		root.dataset.themePref = pref;
		syncControls();
		settle();
	}

	document.addEventListener('click', (event) => {
		const toggle = (event.target as Element).closest('[data-theme-toggle]');
		if (toggle) choose(target === 'dark' ? 'light' : 'dark', toggle);
	});

	document.addEventListener('select-change', (event) => {
		const { value } = (event as CustomEvent<{ value: string }>).detail;
		const select = event.target as Element;
		if (select.matches('[data-select="theme"]') && isPreference(value)) choose(value, select);
	});

	systemDark.addEventListener('change', () => {
		if (preference !== 'system') return;
		origin = { x: innerWidth, y: 0 };
		target = resolveTheme('system');
		syncControls();
		settle();
	});

	document.addEventListener('astro:before-swap', (event) => {
		event.newDocument.documentElement.dataset.theme = target;
		event.newDocument.documentElement.dataset.themePref = preference;
		dressBrowser(event.newDocument, target);
	});

	document.addEventListener('astro:page-load', syncControls);
	syncControls();
}
