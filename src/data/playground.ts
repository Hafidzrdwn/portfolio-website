export type PlaygroundStatus = 'live' | 'oss' | 'archived';
export type PlaygroundSlug = 'kurs-cepat' | 'resep-bot' | 'laravel-starter' | 'split-bill' | 'pomodoro-mini' | 'qr-menu';

// Placeholder content from the design, the user swaps in real projects in the final content pass.
export const playground = {
	total: 20,
	counts: [
		{ label: 'Tool', count: 8 },
		{ label: 'UI', count: 6 },
		{ label: 'Bot', count: 3 },
		{ label: 'Kit', count: 3 },
		{ label: 'OSS', count: 5 },
	],
	recent: [
		{ slug: 'kurs-cepat', status: 'live' },
		{ slug: 'resep-bot', status: 'live' },
		{ slug: 'laravel-starter', status: 'oss' },
		{ slug: 'split-bill', status: 'live' },
		{ slug: 'pomodoro-mini', status: 'archived' },
		{ slug: 'qr-menu', status: 'oss' },
	] satisfies { slug: PlaygroundSlug; status: PlaygroundStatus }[],
};
