import type { StoredImage } from '@/lib/images/limits';
import type { Block } from '@/lib/rich-text/blocks';
import type { Kind } from './messages';

type Draft = { kind: Kind; blocks: Block[]; images: StoredImage[] };
const empty: Draft = { kind: 'hello', blocks: [], images: [] };

// Outlives a language switch, which replaces the form, but never the visit.
let draft = empty;

export const keptDraft = () => draft;
export const keepDraft = (written: Draft) => void (draft = written);
export const clearDraft = () => keepDraft(empty);
