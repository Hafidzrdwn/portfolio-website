export const themePreferences = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof themePreferences)[number];
type Theme = 'light' | 'dark';

const storageKey = 'theme';
const revealMs = 600;
const fadeMs = 200;
const easeOut = 'cubic-bezier(0.2, 0, 0, 1)';

const isPreference = (value: unknown): value is ThemePreference => themePreferences.includes(value as ThemePreference);

function readPreference(): ThemePreference {
	try {
		const saved = localStorage.getItem(storageKey);
		if (isPreference(saved)) return saved;
	} catch {}
	return 'light';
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
	let switching = false;

	async function reveal(theme: Theme) {
		const apply = () => {
			root.dataset.theme = theme;
		};
		if (!document.startViewTransition) return apply();

		root.dataset.themeSwitching = '';
		const transition = document.startViewTransition(apply);
		try {
			await transition.ready;
			const { x, y } = origin;
			const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
			const keyframes = reducedMotion.matches
				? { opacity: [0, 1] }
				: { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] };
			root.animate(keyframes, {
				duration: reducedMotion.matches ? fadeMs : revealMs,
				easing: easeOut,
				pseudoElement: '::view-transition-new(root)',
			});
		} catch {
			// The router's own view transition skipped this one, the theme is already applied.
		}
		await transition.finished;
		delete root.dataset.themeSwitching;
	}

	// Clicks during a reveal only move the target, so a burst of clicks plays out one reveal at a time instead of cutting each other off.
	async function settle() {
		if (switching) return;
		switching = true;
		while (shownTheme() !== target) await reveal(target);
		switching = false;
	}

	function syncControls() {
		document.querySelectorAll<HTMLSelectElement>('[data-theme-select]').forEach((select) => (select.value = preference));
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

	document.addEventListener('change', (event) => {
		const select = event.target as HTMLSelectElement;
		if (select.matches('[data-theme-select]') && isPreference(select.value)) choose(select.value, select);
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
	});

	document.addEventListener('astro:page-load', syncControls);
	syncControls();
}
