export type PlaygroundStatus = 'live' | 'oss' | 'archived';
export type PlaygroundCategory = 'tool' | 'ui' | 'bot' | 'kit';
export type TileTone = 'success' | 'ink' | 'muted' | 'plain';

export interface PlaygroundApp {
	category: PlaygroundCategory;
	status: PlaygroundStatus;
	icon: string;
	tile: TileTone;
	made: string;
	weeks: number;
	stack: string[];
	site?: string;
}

// Placeholder projects, the user swaps in real ones in the final content pass. Their texts live in i18n/lab-apps.ts.
const apps = {
	'resep-bot': { category: 'bot', status: 'live', icon: 'bot', tile: 'success', made: '2025-05', weeks: 2, stack: ['Node.js', 'Telegram API', 'SQLite'], site: 'resep.hafidzrdwn.my.id' },
	'kurs-cepat': { category: 'tool', status: 'live', icon: 'arrow-left-right', tile: 'ink', made: '2025-03', weeks: 2, stack: ['Vue 3', 'PWA', 'Service Worker'], site: 'kurs.hafidzrdwn.my.id' },
	'laravel-starter': { category: 'kit', status: 'oss', icon: 'package', tile: 'muted', made: '2025-01', weeks: 3, stack: ['Laravel', 'Inertia', 'Tailwind CSS'] },
	'split-bill': { category: 'tool', status: 'live', icon: 'receipt', tile: 'ink', made: '2024-11', weeks: 1, stack: ['Vue 3', 'Tailwind CSS'], site: 'split.hafidzrdwn.my.id' },
	'qr-menu': { category: 'tool', status: 'oss', icon: 'qr-code', tile: 'ink', made: '2024-09', weeks: 2, stack: ['Laravel', 'MySQL', 'Alpine.js'] },
	'jadwal-sholat': { category: 'tool', status: 'live', icon: 'moon', tile: 'plain', made: '2024-07', weeks: 1, stack: ['JavaScript', 'PWA'], site: 'sholat.hafidzrdwn.my.id' },
	'commit-lint-id': { category: 'tool', status: 'oss', icon: 'terminal', tile: 'ink', made: '2024-05', weeks: 1, stack: ['Node.js', 'TypeScript'] },
	'palette-kit': { category: 'ui', status: 'live', icon: 'palette', tile: 'plain', made: '2024-03', weeks: 2, stack: ['Vue 3', 'Tailwind CSS'], site: 'palette.hafidzrdwn.my.id' },
	'catatan-md': { category: 'tool', status: 'archived', icon: 'notebook-pen', tile: 'plain', made: '2023-12', weeks: 3, stack: ['Vue 3', 'IndexedDB'] },
	'pomodoro-mini': { category: 'tool', status: 'archived', icon: 'timer', tile: 'plain', made: '2023-11', weeks: 1, stack: ['JavaScript', 'CSS'] },
	'ongkir-cek': { category: 'tool', status: 'live', icon: 'truck', tile: 'success', made: '2023-10', weeks: 2, stack: ['Laravel', 'REST API'], site: 'ongkir.hafidzrdwn.my.id' },
	'css-batik': { category: 'ui', status: 'live', icon: 'flower-2', tile: 'muted', made: '2023-09', weeks: 1, stack: ['CSS', 'SVG'], site: 'batik.hafidzrdwn.my.id' },
	'tugas-bot': { category: 'bot', status: 'live', icon: 'calendar-clock', tile: 'ink', made: '2023-07', weeks: 2, stack: ['Node.js', 'Telegram API'], site: 'tugas.hafidzrdwn.my.id' },
	'kartu-ucapan': { category: 'ui', status: 'live', icon: 'gift', tile: 'success', made: '2023-05', weeks: 1, stack: ['Vue 3', 'Canvas'], site: 'kartu.hafidzrdwn.my.id' },
	'vue-starter': { category: 'kit', status: 'oss', icon: 'blocks', tile: 'plain', made: '2023-03', weeks: 1, stack: ['Vue 3', 'Vite', 'TypeScript'] },
	'jam-kota': { category: 'ui', status: 'archived', icon: 'clock', tile: 'muted', made: '2023-01', weeks: 1, stack: ['JavaScript', 'SVG'] },
	'express-starter': { category: 'kit', status: 'oss', icon: 'server', tile: 'ink', made: '2022-11', weeks: 2, stack: ['Express', 'Prisma', 'MySQL'] },
	'antri-bot': { category: 'bot', status: 'archived', icon: 'ticket', tile: 'plain', made: '2022-09', weeks: 2, stack: ['Node.js', 'WhatsApp API'] },
	'tombol-lab': { category: 'ui', status: 'archived', icon: 'mouse-pointer-click', tile: 'muted', made: '2022-07', weeks: 1, stack: ['HTML', 'CSS'] },
	'grid-mainan': { category: 'ui', status: 'archived', icon: 'grid-3x3', tile: 'plain', made: '2022-05', weeks: 1, stack: ['HTML', 'CSS', 'JavaScript'] },
} satisfies Record<string, PlaygroundApp>;

export type PlaygroundSlug = keyof typeof apps;

export const playgroundApps: Record<PlaygroundSlug, PlaygroundApp> = apps;

const list = Object.values(playgroundApps);
const countStatus = (status: PlaygroundStatus) => list.filter((app) => app.status === status).length;
const category = (key: PlaygroundCategory, label: string, icon: string) => ({ key, label, icon, count: list.filter((app) => app.category === key).length });

export const playground = {
	total: list.length,
	categories: [category('tool', 'Tool', 'wrench'), category('ui', 'UI', 'panels-top-left'), category('bot', 'Bot', 'bot'), category('kit', 'Kit', 'package')],
	statuses: { live: countStatus('live'), oss: countStatus('oss'), archived: countStatus('archived') },
	recent: ['kurs-cepat', 'resep-bot', 'laravel-starter', 'split-bill', 'pomodoro-mini', 'qr-menu'],
	featured: 'kurs-cepat',
} as const satisfies { recent: readonly PlaygroundSlug[]; featured: PlaygroundSlug; [key: string]: unknown };
