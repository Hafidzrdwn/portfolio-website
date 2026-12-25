import type { NodeViewConstructor } from 'prosemirror-view';
import { previewUrl, type StoredImage } from '@/lib/images/limits';
import { noteLook } from './note-look';

const make = <Made extends HTMLElement>(tag: string, props: Partial<Made>): Made => Object.assign(document.createElement(tag) as Made, props);

/** An image in the editor, with a field for its caption and a button that takes it out. */
export const noteImage =
	(imageOf: (id: string) => StoredImage | undefined, copy: { caption: string; image: string; remove: string }): NodeViewConstructor =>
	(node, view, getPos) => {
		let current = node;
		const image = imageOf(node.attrs.id);
		const picture = make<HTMLImageElement>('img', { src: image ? previewUrl(image) : '', alt: copy.image, className: noteLook.picture, draggable: false });
		if (image) Object.assign(picture, { width: image.width, height: image.height });
		const caption = make<HTMLInputElement>('input', { value: node.attrs.caption, placeholder: copy.caption, ariaLabel: copy.caption, maxLength: 200, className: 'h-11 w-full rounded-lg bg-surface-raised px-3 text-16 text-ink rim rim-border-strong placeholder:text-14 placeholder:text-muted' });
		const remove = make<HTMLButtonElement>('button', { type: 'button', textContent: '×', ariaLabel: copy.remove, title: copy.remove, className: 'absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-inverse text-20 text-on-inverse' });
		const dom = make('figure', { className: 'relative flex flex-col gap-2 py-1', contentEditable: 'false' });
		dom.append(picture, remove, caption);

		caption.addEventListener('input', () => view.dispatch(view.state.tr.setNodeMarkup(getPos()!, null, { ...current.attrs, caption: caption.value })));
		remove.addEventListener('click', () => {
			view.dispatch(view.state.tr.delete(getPos()!, getPos()! + current.nodeSize));
			view.focus();
		});
		return {
			dom,
			update(next) {
				if (next.type !== current.type || next.attrs.id !== current.attrs.id) return false;
				current = next;
				if (caption.value !== next.attrs.caption) caption.value = next.attrs.caption;
				return true;
			},
			stopEvent: ({ target }) => target === caption || target === remove,
			ignoreMutation: () => true,
		};
	};
