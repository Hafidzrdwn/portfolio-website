import type { Lang } from '@/i18n';
import type { NoteText, NoteTexts } from './owner-resources';
import type { NoteBlock } from './resources';

/** What is being written, before the database has it. */
export type Draft = { texts: NoteTexts; tags: string[] };

const emptyText = (): NoteText => ({ title: '', summary: '', blocks: [] });
export const emptyDraft = (): Draft => ({ texts: { id: emptyText(), en: emptyText() }, tags: [] });
export const copyOf = ({ texts, tags }: Draft): Draft => JSON.parse(JSON.stringify({ texts: { id: texts.id, en: texts.en }, tags }));
export const keyOf = (draft: Draft) => JSON.stringify([draft.texts.id, draft.texts.en, draft.tags]);

const partsOf = ({ title, summary, blocks }: NoteText) => ({ title: title.trim(), summary: summary.trim(), body: blocks.length });
export const isBlank = ({ texts, tags }: Draft) => !tags.length && Object.values(texts).every((text) => !Object.values(partsOf(text)).some(Boolean));
export const missingIn = (texts: NoteTexts) =>
	(['id', 'en'] as Lang[]).flatMap((lang) => Object.entries(partsOf(texts[lang])).flatMap(([part, filled]) => (filled ? [] : [{ lang, part: part as 'title' | 'summary' | 'body' }])));

const lengthOf = (block: NoteBlock) => {
	if (block.kind === 'divider') return 0;
	if (block.kind === 'image') return block.caption.length;
	return block.kind === 'code' ? block.text.length : block.items.flat().reduce((sum, { text }) => sum + text.length, 0);
};
export const noteLength = (blocks: NoteBlock[]) => blocks.reduce((sum, block) => sum + lengthOf(block), 0);

export const imageIds = (texts: NoteTexts) => [...new Set(Object.values(texts).flatMap(({ blocks }) => blocks.flatMap((block) => (block.kind === 'image' ? [block.id] : []))))];
/** Gives every image another id, or takes it out when there is none. */
export function withImages(draft: Draft, idOf: (id: string) => string | undefined): Draft {
	const changed = copyOf(draft);
	for (const text of Object.values(changed.texts)) {
		text.blocks = text.blocks.flatMap((block) => {
			const id = block.kind === 'image' ? idOf(block.id) : '';
			return id === undefined ? [] : block.kind === 'image' ? { ...block, id } : block;
		});
	}
	return changed;
}
