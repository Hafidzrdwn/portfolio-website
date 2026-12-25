import { ownedNotes, type NoteItem, type OwnedNote } from '@/lib/resources/owner-resources';
import { inboxMessages } from './inbox';
import { isKept, keep } from './kept';
import { isLoggedIn } from './owner-session';

export type NotesPage = { notes: NoteItem[]; note: OwnedNote | null };
export const notesPage = async (): Promise<NotesPage> => ({ notes: await ownedNotes(), note: null });

const tabs = [
	{ name: 'messages', read: inboxMessages },
	{ name: 'resources', read: notesPage },
] as const;

/** Loads the tabs that were not open yet, so the first switch is ready too. When it fails, the tab loads by itself. */
export function warmTabs() {
	for (const { name, read } of tabs) {
		if (isKept(name)) continue;
		read().then((data) => isLoggedIn() && !isKept(name) && keep(name, data), () => undefined);
	}
}
