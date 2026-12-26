import type { Lang } from '@/i18n';
import { ticketShape, type StoredImage } from '@/lib/images/limits';
import { call, change } from '@/lib/inbox/owner-call';
import { drop } from '@/lib/inbox/kept';
import { ask } from '@/lib/supabase';
import type { Counts, NoteBlock, SharedResource } from './resources';

export const statuses = ['draft', 'link', 'public'] as const;
export type Status = (typeof statuses)[number];
export type NoteText = { title: string; summary: string; blocks: NoteBlock[] };
export type NoteTexts = Record<Lang, NoteText>;
export type SavedNote = { id: string; slug: string | null; status: Status; tags: string[]; updatedAt: string };
export type LinkedNote = Pick<SavedNote, 'id' | 'slug' | 'status'> & { titles: Record<Lang, string> };
export type NoteItem = SavedNote & LinkedNote & Counts;
export type OwnedNote = SavedNote & { texts: NoteTexts; images: StoredImage[] };
export type NoteProblem = 'long' | 'incomplete' | 'full' | 'gone' | 'picture';

export const limits = { title: 100, summary: 200, note: 10_000, images: 5, tags: 3, tag: 24 };

export const ownedNotes = () => call<NoteItem[]>('inbox_resources');
let linkable: Promise<LinkedNote[]> | undefined;
export function linkableNotes() {
	linkable ??= ownedNotes().then((notes) => notes.filter(({ status }) => status !== 'draft'));
	linkable.catch(() => (linkable = undefined));
	return linkable;
}
export const ownedNote = async (id: string) => (ticketShape.test(id) ? call<OwnedNote | null>('owned_resource', { resource: id }) : null);
const dropList = () => drop('resources');
export const saveNote = (id: string | null, texts: NoteTexts, tags: string[], status: Status) =>
	call<(SavedNote & { error?: undefined }) | { error: NoteProblem }>('save_resource', { resource: id, texts, tags, status }).finally(dropList);
export const sharedNote = (slug: string, lang: Lang) => ask<SharedResource | null>('shared_resource', { slug, lang });
export const deleteNote = (id: string) => change('delete_resource', { resource: id }).finally(dropList);
