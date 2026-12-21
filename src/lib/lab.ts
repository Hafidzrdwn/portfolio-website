import type { PlaygroundStatus, TileTone } from '../data/playground';

export const statusFill: Record<PlaygroundStatus, string> = {
	live: 'bg-success',
	oss: 'bg-info',
	archived: 'bg-archived',
};

export const tileTone: Record<TileTone | 'folder' | 'file', string> = {
	success: 'bg-success text-on-success',
	ink: 'bg-ink-strong text-bg',
	muted: 'bg-bg-muted text-ink-strong',
	plain: 'bg-bg text-ink',
	folder: 'bg-[#dbe4ff] text-[#3b5bdb]',
	file: 'bg-bg text-muted',
};
