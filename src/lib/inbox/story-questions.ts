import { inboxCopy } from '@/data/inbox';
import { card, cardsEnd, cardTop, figureScales, startStory, storyTime, textLeft, textWidth, timeSize, type StoryTheme } from './story-canvas';
import { drawPicture, fitPictures, loadPicture } from './story-picture';
import { cutLines, fitText, wrapText } from './story-text';

/** A picture is only shown for a message without words. */
export type Question = { alias: string; kind: string; body: string; image?: string; sentAt: string };

export const maxQuestions = 4;
const sizes = { largest: 46, smallest: 32 };
const roomySize = 38;
const head = 58;
const pad = 40;
const gap = 20;
// The name stands beside a picture, which leaves the picture more height.
const picture = { widest: 440, least: 140, gap: 32, nameLine: 36 };

/** Up to four messages as a stack of cards, all in one text size. */
export async function drawQuestions(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, questions: Question[]) {
	const pictures = await Promise.all(questions.map(({ image }) => (image ? loadPicture(image) : undefined)));
	const shownPictures = pictures.filter((shown) => !!shown);
	const { context, colors, fonts, write, block, wave } = await startStory(canvas, theme, figure, inboxCopy.image.invite);
	const written = questions.filter(({ image }) => !image);
	const frames = questions.length * (pad * 2 + gap) - gap + written.length * head;

	function layOutTexts(room: number) {
		for (let size = sizes.largest; ; size -= 2) {
			const texts = written.map(({ body }) => fitText(context, fonts.body, body, { largest: size, smallest: size }, room));
			const line = texts[0]?.line ?? 0;
			const fits = line && Math.floor(room / line);
			// Short messages stay whole, the long ones share what is left.
			let most = Math.max(...texts.map(({ lines }) => lines.length));
			const isWhole = texts.reduce((total, { lines }) => total + lines.length, 0) <= fits;
			if (!isWhole && size > sizes.smallest) continue;
			while (texts.reduce((total, { lines }) => total + Math.min(lines.length, most), 0) > fits) most--;
			return { size, line, texts: texts.map(({ lines }) => cutLines(context, lines, most)), isRoomy: isWhole && size >= roomySize };
		}
	}

	function layOut(scale: number) {
		const room = cardsEnd - cardTop(scale) - frames;
		const text = layOutTexts(room - shownPictures.length * picture.least);
		const { boxes, isWhole } = fitPictures(shownPictures, picture.widest, room - text.texts.flat().length * text.line);
		return { ...text, scale, boxes, isRoomy: text.isRoomy && isWhole };
	}
	const layouts = figureScales.map(layOut);
	const { scale, size, line, texts, boxes } = layouts.find(({ isRoomy }) => isRoomy) ?? layouts.at(-1)!;

	wave(scale);
	let top = cardTop(scale);
	questions.forEach((question, index) => {
		const shown = pictures[index];
		const height = pad * 2 + (shown ? drawPictureCard(question, shown) : drawTextCard(question));
		top += height + gap;
	});

	/** Both paint one card at the current place and answer how high its content is. */
	function drawTextCard({ alias, kind, sentAt }: Question) {
		const lines = texts.shift()!;
		const height = head + lines.length * line;
		block(card.left, top, card.width, height + pad * 2, colors.card, 44);
		write(alias, textLeft, top + pad, fonts.label(26), colors.muted);
		write(`${kind} · ${storyTime(sentAt)}`, textLeft + textWidth, top + pad + 1, fonts.body(timeSize), colors.muted, 'right');
		lines.forEach((text, row) => write(text, textLeft, top + pad + head + row * line, fonts.body(size), colors.ink));
		return height;
	}
	function drawPictureCard({ alias, kind, sentAt }: Question, shown: HTMLImageElement) {
		const box = boxes.shift()!;
		block(card.left, top, card.width, box.height + pad * 2, colors.card, 44);
		drawPicture(context, shown, textLeft, top + pad, box);
		const left = textLeft + box.width + picture.gap;
		context.font = fonts.label(28);
		const names = wrapText(context, alias, textLeft + textWidth - left);
		names.forEach((text, row) => write(text, left, top + pad + 6 + row * picture.nameLine, fonts.label(28), colors.ink));
		const below = top + pad + 14 + names.length * picture.nameLine;
		write(kind, left, below, fonts.body(timeSize), colors.muted);
		write(storyTime(sentAt), left, below + 34, fonts.body(timeSize), colors.muted);
		return box.height;
	}
}
