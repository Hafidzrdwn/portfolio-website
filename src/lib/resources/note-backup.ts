import type { Draft } from './note-draft';

/** Unsaved writing, kept in this browser until the database has it. The base says which saved version it continues. */
export type Backup = { base: string; draft: Draft };
const keyOf = (id: string | undefined) => `resource-${id ?? 'new'}`;

export function readBackup(id: string | undefined): Backup | undefined {
	try {
		return JSON.parse(localStorage.getItem(keyOf(id)) ?? 'null') ?? undefined;
	} catch {}
}
export function keepBackup(id: string | undefined, backup: Backup) {
	try {
		localStorage.setItem(keyOf(id), JSON.stringify(backup));
	} catch {}
}
export const dropBackup = (id: string | undefined) => localStorage.removeItem(keyOf(id));
