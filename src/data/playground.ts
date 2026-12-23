import { folderApps } from './playground-folders';

export type PlaygroundStatus = 'live' | 'building' | 'code' | 'archived';
export type PlaygroundFolder = 'data-ai' | 'archive';
export type PlaygroundCategory = 'tool' | 'game' | 'learning' | 'experiment' | PlaygroundFolder;
export type TileTone = 'success' | 'ink' | 'muted' | 'plain';

export interface PlaygroundApp {
	category: PlaygroundCategory;
	status: PlaygroundStatus;
	icon: string;
	tile: TileTone;
	made: string;
	stack: string[];
	site?: string;
	repo?: string;
}

// Keys are the repository names on GitHub, `made` is the day the repository was created.
const apps = {
	'gaspol-suroboyo': { category: 'game', status: 'building', icon: 'motorbike', tile: 'success', made: '2026-12-23', stack: ['Three.js', 'Preact', 'TypeScript'] },
	coverstamp: { category: 'experiment', status: 'code', icon: 'disc-album', tile: 'ink', made: '2026-12-10', stack: ['Python', 'MediaPipe', 'OpenCV'] },
	devplay: { category: 'learning', status: 'building', icon: 'book-open', tile: 'plain', made: '2026-10-18', stack: ['Astro', 'React', 'TypeScript'] },
	'forked-pwa': { category: 'tool', status: 'live', icon: 'git-fork', tile: 'success', made: '2026-10-17', stack: ['Vue 3', 'TypeScript', 'IndexedDB'], site: 'forked.hafidzrdwn.dev' },
	bolehbeli: { category: 'tool', status: 'live', icon: 'shopping-bag', tile: 'ink', made: '2026-10-13', stack: ['Vue 3', 'TypeScript', 'PWA'], site: 'bolehbeli.hafidzrdwn.dev' },
	arus: { category: 'tool', status: 'building', icon: 'waves', tile: 'muted', made: '2026-10-12', stack: ['Go'] },
	cquest: { category: 'game', status: 'code', icon: 'swords', tile: 'plain', made: '2026-10-04', stack: ['React', 'TypeScript', 'WebRTC'] },
	astrotheter: { category: 'game', status: 'live', icon: 'rocket', tile: 'success', made: '2026-10-03', stack: ['React', 'TypeScript', 'Matter.js'], site: 'astrotheter.hafidzrdwn.dev' },
	'spk-tools': { category: 'tool', status: 'live', icon: 'scale', tile: 'ink', made: '2026-09-24', stack: ['React', 'TypeScript', 'Gemini API'], site: 'decisigraph.hafidzrdwn.dev' },
	doc2md: { category: 'tool', status: 'code', icon: 'file-output', tile: 'plain', made: '2026-09-23', stack: ['Python', 'FastAPI'] },
	snapform: { category: 'tool', status: 'building', icon: 'camera', tile: 'muted', made: '2026-07-06', stack: ['Next.js', 'TypeScript', 'Zustand'] },
	'katalis-js': { category: 'experiment', status: 'building', icon: 'atom', tile: 'plain', made: '2026-06-30', stack: ['JavaScript', 'Vite'] },
	grafikuy: { category: 'tool', status: 'live', icon: 'chart-column', tile: 'success', made: '2026-05-09', stack: ['React', 'D3', 'Chart.js'], site: 'grafikuy.hafidzrdwn.dev' },
	realtime_form: { category: 'tool', status: 'live', icon: 'clipboard-list', tile: 'ink', made: '2026-05-02', stack: ['React', 'Firebase', 'Tailwind CSS'], site: 'form.hafidzrdwn.dev' },
	mathvista: { category: 'learning', status: 'live', icon: 'square-function', tile: 'muted', made: '2026-03-05', stack: ['JavaScript', 'Math.js', 'Plotly'], site: 'mathvista.hafidzrdwn.dev' },
	'virus-slayer-game': { category: 'game', status: 'code', icon: 'bug', tile: 'success', made: '2023-02-28', stack: ['JavaScript', 'Canvas'] },
	'vowels-counter-app': { category: 'experiment', status: 'live', icon: 'case-sensitive', tile: 'plain', made: '2022-03-25', stack: ['JavaScript', 'CSS'], site: 'hafidzrdwn.github.io/vowels-counter-app' },
	'tip-calculator-app': { category: 'tool', status: 'live', icon: 'calculator', tile: 'ink', made: '2022-03-22', stack: ['JavaScript', 'CSS'], site: 'tipcalculator.hafidzrdwn.dev' },
	...folderApps,
} satisfies Record<string, PlaygroundApp>;

export type PlaygroundSlug = keyof typeof apps;

export const playgroundApps: Record<PlaygroundSlug, PlaygroundApp> = apps;

const list = Object.values(playgroundApps);
const category = <Key extends PlaygroundCategory>(key: Key, label: string, icon: string) => ({ key, label, icon, count: list.filter((app) => app.category === key).length });
const categories = [category('tool', 'Tool', 'wrench'), category('game', 'Game', 'gamepad-2'), category('learning', 'Learning', 'graduation-cap'), category('experiment', 'Experiment', 'flask-conical')];
const folders = [category('data-ai', 'data-ai/', 'folder-kanban'), category('archive', 'archive/', 'folder-archive')];

export const isFolder = (key?: string): key is PlaygroundFolder => folders.some((folder) => folder.key === key);

// The total and the statuses count what lies on the desk, each folder has its own count.
const onDesk = list.filter((app) => !isFolder(app.category));
const countStatus = (status: PlaygroundStatus) => onDesk.filter((app) => app.status === status).length;

export const playground = {
	total: onDesk.length,
	categories,
	folders,
	groups: [...categories, ...folders],
	statuses: { live: countStatus('live'), building: countStatus('building'), code: countStatus('code') },
	// Last pushed first, as `ls -t` in the teaser says.
	recent: ['gaspol-suroboyo', 'coverstamp', 'spk-tools', 'devplay', 'forked-pwa', 'doc2md'],
	featured: 'spk-tools',
} as const satisfies { recent: readonly PlaygroundSlug[]; featured: PlaygroundSlug; [key: string]: unknown };
