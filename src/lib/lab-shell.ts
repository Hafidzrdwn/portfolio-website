import { ref } from 'vue';
import { playground, type PlaygroundFolder } from '../data/playground';
import { fill, type LabApp, type LabCopy } from './lab';

export type Line = { id: number; kind: 'command' | 'note' | 'apps'; text: string; apps?: LabApp[] };

export interface ShellActions {
	open: (app: LabApp) => void;
	code: (app: LabApp) => void;
	browse: (folder?: PlaygroundFolder) => void;
	random: () => LabApp;
	readme: () => void;
	theme: (theme: string) => void;
	language: (lang: string) => void;
	home: () => void;
}

const maxLines = 200;
const themes = ['light', 'dark', 'system'];
const languages = ['en', 'id'];

export function createShell(apps: LabApp[], copy: LabCopy['terminal'], actions: ShellActions) {
	const lines = ref<Line[]>([]);
	const history: string[] = [];
	const types = [...playground.groups.map(({ key }) => key), ...Object.keys(playground.statuses)];
	const slugs = apps.map(({ slug }) => slug);
	const folders = playground.folders.map(({ key }) => key);
	let nextId = 0;

	function print(kind: Line['kind'], text: string, listed?: LabApp[]) {
		lines.value = [...lines.value, { id: nextId++, kind, text, apps: listed }].slice(-maxLines);
	}
	const note = (text: string) => print('note', text);
	const usage = (text: string) => note(fill(copy.usage, { usage: text }));
	const describe = ({ stack, status }: LabApp) => note(`→ ${copy.opened} · ${stack.slice(0, 2).join(', ')} · ${status}`);

	function findApp(name: string) {
		const slug = name.toLowerCase().replace(/\.app$/, '');
		const close = apps.filter((app) => app.slug.startsWith(slug));
		return apps.find((app) => app.slug === slug) ?? (close.length === 1 ? close[0] : undefined);
	}

	function withApp(command: string, name: string, act: (app: LabApp) => void) {
		if (!name) return usage(`${command} <name>`);
		const app = findApp(name);
		if (app) act(app);
		else note(fill(copy.missing, { name }));
	}

	function open(app: LabApp) {
		actions.open(app);
		describe(app);
	}

	function openNamed(name: string) {
		const folder = folders.find((key) => key === name.toLowerCase().replace(/\/$/, ''));
		if (!folder) return withApp('open', name, open);
		actions.browse(folder);
		note(`→ ${folder}/ ${copy.openedFolder}`);
	}

	const commands: Record<string, (argument: string) => void> = {
		help: () => {
			note(Object.keys(commands).filter((name) => !hidden.includes(name)).join('  '));
			note(copy.help);
		},
		ls: (type) => {
			const wanted = type.replace(/^-\S*\s*|\/$/g, '').toLowerCase();
			if (wanted && !types.includes(wanted)) return usage(`ls [${types.join('|')}]`);
			print('apps', '', apps.filter(({ category, status }) => (wanted ? category === wanted || status === wanted : !folders.some((key) => key === category))));
			if (!wanted) note(playground.folders.map(({ label }) => label).join('  '));
		},
		open: openNamed,
		code: (name) =>
			withApp('code', name, (app) => {
				actions.code(app);
				note(`→ ${copy.openedCode}`);
			}),
		random: () => describe(actions.random()),
		readme: () => {
			actions.readme();
			note(`→ README.md ${copy.openedReadme}`);
		},
		theme: (theme) => (themes.includes(theme) ? actions.theme(theme) : usage(`theme <${themes.join('|')}>`)),
		lang: (lang) => (languages.includes(lang) ? actions.language(lang) : usage(`lang <${languages.join('|')}>`)),
		clear: () => (lines.value = []),
		exit: actions.home,
		cat: (file) => (/^readme/i.test(file) ? commands.readme('') : usage('cat README.md')),
		cd: (name) => (/^(\.\.|~)?\/?$/.test(name) ? actions.browse() : openNamed(name)),
		sudo: () => note(copy.sudo),
	};
	const hidden = ['help', 'cat', 'cd', 'sudo'];

	function run(input: string) {
		const line = input.trim();
		print('command', line);
		if (!line) return;
		if (history.at(-1) !== line) history.push(line);
		const [name, ...rest] = line.split(/\s+/);
		const command = Object.hasOwn(commands, name.toLowerCase()) && commands[name.toLowerCase()];
		if (command) command(rest.join(' '));
		else note(fill(copy.unknown, { name }));
	}

	// Fills in as much as all matching words share, the way a shell does on Tab.
	function complete(input: string) {
		const [, before, word] = input.match(/^(.*\s)?(\S*)$/)!;
		const choices: Record<string, string[]> = { open: [...slugs, ...folders], cd: folders, code: slugs, ls: types, theme: themes, lang: languages };
		const pool = before ? (choices[before.trim()] ?? []) : Object.keys(commands);
		const found = pool.filter((choice) => choice.startsWith(word));
		if (!word || !found.length) return input;
		let shared = found[0];
		while (!found.every((choice) => choice.startsWith(shared))) shared = shared.slice(0, -1);
		return `${before ?? ''}${shared}${found.length === 1 && !before ? ' ' : ''}`;
	}

	// Projects opened with the mouse show up here as if they were typed.
	function echoOpen(app: LabApp) {
		print('command', `open ${app.slug}.app`);
		describe(app);
	}

	return { lines, history, run, complete, echoOpen };
}

export type Shell = ReturnType<typeof createShell>;
