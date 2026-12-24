import type { Kind } from './messages';

// Outlives a language switch, which replaces the form, but never the visit.
let draft: { kind: Kind; body: string } = { kind: 'hello', body: '' };

export const keptDraft = () => draft;
export const keepDraft = (kind: Kind, body: string) => void (draft = { kind, body });
export const clearDraft = () => keepDraft('hello', '');
