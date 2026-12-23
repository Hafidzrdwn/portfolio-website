import type { PlaygroundApp, PlaygroundSlug, PlaygroundStatus, TileTone } from '../data/playground';
import type { Dictionary } from '../i18n/id';
import type { LabAppText } from '../i18n/lab-apps';

export type LabCopy = Dictionary['lab'];

export interface LabApp extends Pick<PlaygroundApp, 'category' | 'status' | 'icon' | 'tile' | 'stack' | 'site'>, LabAppText {
	slug: PlaygroundSlug;
	categoryLabel: string;
	year: string;
	made: string;
	code: string;
}

export interface LanguageLink {
	lang: string;
	label: string;
	href: string;
}

export const statusFill: Record<PlaygroundStatus, string> = {
	live: 'bg-success',
	building: 'bg-building',
	code: 'bg-info',
	archived: 'bg-faint',
};

export const tileTone: Record<TileTone | 'folder' | 'file', string> = {
	success: 'bg-success text-on-success',
	ink: 'bg-ink-strong text-bg',
	muted: 'bg-bg-muted text-ink-strong',
	plain: 'bg-bg text-ink',
	folder: 'bg-[#dbe4ff] text-[#3b5bdb]',
	file: 'bg-bg text-muted',
};

export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));

export const openTab = (url: string) => window.open(url, '_blank', 'noopener');
