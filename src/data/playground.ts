export type PlaygroundStatus = 'live' | 'oss' | 'archived';
export type TileTone = 'success' | 'ink' | 'muted' | 'plain';

const app = (icon: string, tile: TileTone, status: PlaygroundStatus) => ({ icon: `lucide:${icon}`, tile, status });

// Placeholder content from the design, the user swaps in real projects in the final content pass.
export const playgroundApps = {
	'resep-bot': app('bot', 'success', 'live'),
	'kurs-cepat': app('arrow-left-right', 'ink', 'live'),
	'laravel-starter': app('package', 'muted', 'oss'),
	'split-bill': app('receipt', 'ink', 'live'),
	'pomodoro-mini': app('timer', 'plain', 'archived'),
	'qr-menu': app('qr-code', 'ink', 'oss'),
	'jadwal-sholat': app('moon', 'plain', 'live'),
	'commit-lint-id': app('terminal', 'ink', 'oss'),
	'palette-kit': app('palette', 'plain', 'live'),
	'catatan-md': app('notebook-pen', 'plain', 'archived'),
};

export type PlaygroundSlug = keyof typeof playgroundApps;

export const playground = {
	total: 20,
	categories: [
		{ key: 'tool', label: 'Tool', icon: 'lucide:wrench', count: 8 },
		{ key: 'ui', label: 'UI', icon: 'lucide:panels-top-left', count: 6 },
		{ key: 'bot', label: 'Bot', icon: 'lucide:bot', count: 3 },
		{ key: 'kit', label: 'Kit', icon: 'lucide:package', count: 3 },
	],
	statuses: { live: 9, oss: 5, archived: 6 } satisfies Record<PlaygroundStatus, number>,
	recent: ['kurs-cepat', 'resep-bot', 'laravel-starter', 'split-bill', 'pomodoro-mini', 'qr-menu'] satisfies PlaygroundSlug[],
	shelf: ['resep-bot', 'kurs-cepat', 'laravel-starter', 'split-bill', 'qr-menu', 'jadwal-sholat', 'commit-lint-id', 'palette-kit', 'catatan-md'] satisfies PlaygroundSlug[],
	featured: {
		slug: 'kurs-cepat',
		category: 'tool',
		year: 2025,
		stack: ['Vue 3', 'PWA', 'Service Worker'],
		site: 'kurs.hafidzrdwn.my.id',
		code: 'https://github.com/hafidzrdwn/kurs-cepat',
	},
} as const;
