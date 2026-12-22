import { inject, nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, type InjectionKey } from 'vue';
import { playground, type PlaygroundSlug } from '../data/playground';
import { openTab, type LabApp, type LabCopy, type LanguageLink } from './lab';
import { createDesk, type WindowId } from './lab-desk';
import { createShelf, type ShelfItem } from './lab-shelf';
import { createShell } from './lab-shell';

export interface LabProps {
	apps: LabApp[];
	copy: LabCopy;
	themes: Record<'light' | 'dark' | 'system', string>;
	languages: LanguageLink[];
	lang: string;
	homeUrl: string;
}

export const findApp = (apps: LabApp[], slug: string) => apps.find((app) => app.slug === slug)!;

export function randomApp(apps: LabApp[], except: LabApp) {
	const others = apps.filter((app) => app !== except);
	return others[Math.floor(Math.random() * others.length)];
}

// lib/theme.ts and lib/lang.ts listen for this event from the element that carries the matching data-select.
export function pick(name: 'theme' | 'language', value: string, href?: string) {
	document.querySelector(`[data-lab-canvas] [data-select="${name}"]`)?.dispatchEvent(new CustomEvent('select-change', { bubbles: true, detail: { value, href } }));
}

function createSession({ apps, copy, languages, lang }: LabProps) {
	const shelf = createShelf(apps);
	const desk = createDesk();
	const opened = shallowRef(findApp(apps, playground.featured));
	const selected = ref<ShelfItem>(playground.featured);

	function show(app: LabApp) {
		opened.value = app;
		selected.value = app.slug;
		// The folder opens for a project that sits inside it.
		if (!shelf.filtered.value && !shelf.shown.value.includes(app)) shelf.expanded.value = true;
		desk.open('app');
	}

	const shell = createShell(apps, copy.terminal, {
		open: show,
		code: ({ code }) => openTab(code),
		random: () => {
			show(randomApp(apps, opened.value));
			return opened.value;
		},
		readme: () => desk.open('readme'),
		theme: (theme) => pick('theme', theme),
		language: (wanted) => wanted !== lang && pick('language', wanted, languages.find((link) => link.lang === wanted)!.href),
		home: () => document.querySelector<HTMLElement>('[data-lab-home]')?.click(),
	});
	shell.echoOpen(opened.value);

	function openApp(slug: PlaygroundSlug) {
		show(findApp(apps, slug));
		shell.echoOpen(opened.value);
	}

	function openItem(item: ShelfItem) {
		selected.value = item;
		if (item === 'readme') desk.open('readme');
		else if (item === 'more') shelf.expanded.value = true;
		else openApp(item);
	}

	async function focusSearch() {
		desk.open('finder');
		await nextTick();
		document.querySelector<HTMLInputElement>('[data-lab-search]')?.select();
	}

	async function focusTerminal() {
		desk.open('terminal');
		await nextTick();
		document.querySelector<HTMLInputElement>('[data-lab-prompt]')?.focus();
	}

	return { apps, copy, shelf, desk, shell, opened, selected, openApp, openItem, focusSearch, focusTerminal };
}

export type LabSession = ReturnType<typeof createSession>;

// A language switch loads the other page, so the desk is handed over and the reader keeps their windows.
let kept: { lang: string; slug: PlaygroundSlug; windows: LabSession['desk']['windows'] } | undefined;

function keepAcrossLanguages({ apps, lang }: LabProps, { opened, selected, desk }: LabSession) {
	onBeforeUnmount(() => (kept = { lang, slug: opened.value.slug, windows: JSON.parse(JSON.stringify(desk.windows)) }));
	onMounted(() => {
		if (kept && kept.lang !== lang) {
			opened.value = findApp(apps, kept.slug);
			selected.value = kept.slug;
			// Written into the existing windows, since each LabWindow holds on to its own.
			for (const [id, state] of Object.entries(kept.windows)) Object.assign(desk.windows[id as WindowId], state);
		}
		kept = undefined;
	});
}

const sessionKey: InjectionKey<LabSession> = Symbol('lab');

export function provideLab(props: LabProps) {
	const session = createSession(props);
	provide(sessionKey, session);
	keepAcrossLanguages(props, session);
	return session;
}

export const useLab = () => inject(sessionKey)!;
