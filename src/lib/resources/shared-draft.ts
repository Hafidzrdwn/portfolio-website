import { blocksOf, type Run } from '@/lib/rich-text/blocks';
import { keepBackup, readBackup } from './note-backup';
import { emptyDraft } from './note-draft';
import { safeLink } from './safe-link';

const maxTitle = 100;
const maxText = 5000;

const withLinks = ({ text }: Run): Run[] =>
	text
		.split(/(https:\/\/\S+)/)
		.filter(Boolean)
		.map((part) => ({ text: part, link: part.startsWith('https://') ? safeLink(part) : undefined }));

export function takeShared(): boolean {
	const query = new URLSearchParams(location.search);
	const [title, text, url] = ['title', 'text', 'url'].map((name) => query.get(`shared_${name}`)?.trim() ?? '');
	if (!title && !text && !url) return false;
	const isApp = matchMedia('(display-mode: standalone)').matches;
	history.replaceState(history.state, '', location.pathname + (isApp ? '?note=new' : ''));
	if (!isApp) return false;

	const { base, draft } = readBackup(undefined) ?? { base: '', draft: emptyDraft() };
	const note = draft.texts.id;
	const lines = [note.title && title, text, !text.includes(url) && url].filter(Boolean).join('\n').slice(0, maxText);
	note.title ||= title.slice(0, maxTitle);
	note.blocks.push(...blocksOf(lines).map((block) => ({ ...block, items: block.items.map((runs) => runs.flatMap(withLinks)) })));
	keepBackup(undefined, { base, draft });
	return true;
}
