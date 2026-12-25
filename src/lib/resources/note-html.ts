import { noteLabels } from '../../data/note-labels';
import { imageUrl, type StoredImage } from '../images/limits';
import type { Run } from '../rich-text/blocks';
import { noteLook } from './note-look';
import { dayOf, type NoteBlock, type SharedResource } from './resources';
import { safeLink } from './safe-link';

/** Runs on Cloudflare. Every word goes through escapeHtml, the markup around it is written here alone. */
type Labels = (typeof noteLabels)['en'];

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (letter) => entities[letter]);

function runHtml({ text, bold, italic, link }: Run) {
	const slanted = italic ? `<em>${escapeHtml(text)}</em>` : escapeHtml(text);
	const words = bold ? `<strong>${slanted}</strong>` : slanted;
	const href = link && safeLink(link);
	return href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener" class="${noteLook.link}">${words}</a>` : words;
}
const lineHtml = (runs: Run[]) => runs.map(runHtml).join('');

const codeHtml = (text: string, { copy, copied }: Labels) =>
	`<div data-copy-box class="${noteLook.codeBox}"><div class="flex justify-end"><button type="button" data-copy class="group/copy tap-area grid justify-items-end text-12 font-medium text-muted hover:text-ink-strong"><span class="[grid-area:1/1] group-data-done/copy:invisible">${copy}</span><span class="invisible text-success-text [grid-area:1/1] group-data-done/copy:visible" aria-hidden="true">${copied}</span><span role="status" class="sr-only" data-copy-status="${copied}"></span></button></div><pre tabindex="0" class="${noteLook.code}"><code>${escapeHtml(text)}</code></pre></div>`;

function imageHtml(image: StoredImage | undefined, caption: string) {
	if (!image) return '';
	const words = escapeHtml(caption);
	const picture = `<img src="${imageUrl(image)}" srcset="${imageUrl(image, true)} 480w, ${imageUrl(image)} ${image.width}w" sizes="(min-width: 48rem) 44rem, 100vw" width="${image.width}" height="${image.height}" alt="${words}" loading="lazy" decoding="async" class="${noteLook.picture}">`;
	return `<figure class="flex flex-col gap-2 py-2">${picture}${words && `<figcaption class="${noteLook.caption}">${words}</figcaption>`}</figure>`;
}

export function noteHtml({ blocks, images }: Pick<SharedResource, 'blocks' | 'images'>, labels: Labels) {
	const blockHtml = (block: NoteBlock) => {
		switch (block.kind) {
			case 'paragraph':
				return `<p>${lineHtml(block.items[0])}</p>`;
			case 'heading':
				return `<h2 class="${noteLook.heading}">${lineHtml(block.items[0])}</h2>`;
			case 'divider':
				return `<hr class="${noteLook.divider}">`;
			case 'code':
				return codeHtml(block.text, labels);
			case 'image':
				return imageHtml(images.find(({ id }) => id === block.id), block.caption);
			default: {
				const list = block.kind === 'bullets' ? 'ul' : 'ol';
				return `<${list}>${block.items.map((runs) => `<li>${lineHtml(runs)}</li>`).join('')}</${list}>`;
			}
		}
	};
	return blocks.map(blockHtml).join('');
}

/** The day it was shared, and the day of the last change when that is another one. */
export function datesHtml({ sharedAt, updatedAt }: SharedResource, { locale, updated }: Labels) {
	const [shared, changed] = [dayOf(sharedAt, locale), dayOf(updatedAt, locale)];
	const isChanged = updatedAt > sharedAt && changed !== shared;
	return `<time datetime="${escapeHtml(sharedAt)}">${shared}</time>${isChanged ? `<span>${updated} <time datetime="${escapeHtml(updatedAt)}">${changed}</time></span>` : ''}`;
}

export const tagsHtml = ({ tags }: SharedResource, list: string) =>
	tags.map((tag) => `<li><a href="${list}?tag=${encodeURIComponent(tag)}" class="tap-area block rounded-full px-2.5 py-1 text-13 font-medium text-muted rim rim-border-strong hover:text-ink-strong">${escapeHtml(tag)}</a></li>`).join('');
