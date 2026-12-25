import type { Lang, useTranslations } from '@/i18n';
import type { StoredImage } from '@/lib/images/limits';
import type { Block, Run } from '@/lib/rich-text/blocks';

/** The text of a resource as plain data, checked again by the database. An image stands in it by its id. */
export type NoteBlock = Block | { kind: 'heading'; items: Run[][] } | { kind: 'divider' } | { kind: 'code'; text: string } | { kind: 'image'; id: string; caption: string };
type ResourceFacts = { slug: string; title: string; summary: string; tags: string[]; sharedAt: string; updatedAt: string };
/** Each person counts once a day. */
export type Counts = { hearts: number; reads: number };
export type ListedResource = ResourceFacts & Counts;
/** Listed ones are on /resources, the others open only for people who have the address. */
export type SharedResource = ResourceFacts & { listed: boolean; blocks: NoteBlock[]; images: StoredImage[] };
export type ResourcesCopy = ReturnType<typeof useTranslations>['resources'];

export const resourcePath = (slug: string, lang: Lang) => `${lang === 'id' ? '/id' : ''}/resources/${slug}/`;

export const dayOf = (date: string, locale: string) => new Date(date).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });

export const sameTag = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Every tag once, however its capitals are written. */
export const tagsOf = (resources: { tags: string[] }[]) =>
	resources
		.flatMap(({ tags }) => tags)
		.filter((tag, index, all) => all.findIndex((other) => sameTag(tag, other)) === index)
		.sort((a, b) => a.localeCompare(b));

export function hasWords(texts: string[], search: string) {
	const text = texts.join(' ').toLowerCase();
	return search.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}
