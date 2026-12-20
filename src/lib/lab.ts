import type { PlaygroundStatus } from '../data/playground';

export const statusFill: Record<PlaygroundStatus, string> = {
	live: 'bg-success',
	oss: 'bg-info',
	archived: 'bg-archived',
};
