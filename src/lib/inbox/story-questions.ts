import { inboxCopy } from '@/data/inbox';
import { card, cardsEnd, cardTop, figureScales, green, startStory, storyTime, textLeft, textWidth, timeSize, type StoryTheme } from './story-canvas';
import { drawPicture, fitPictures, loadPicture } from './story-picture';
import { cutLines, fitText, wrapText } from './story-text';

/** A picture is only shown for a message without words. */
export type Question = { alias: string; kind: string; body: string; image?: string; sentAt: string; reply?: string };

export const maxQuestions = 4;
/** More replies would leave only a line or two for each. */
export const maxAnswered = 3;

const looks = {
	alone: { sizes: { largest: 46, smallest: 32 }, roomySize: 38, head: 58, pad: 40, gap: 20 },
	answered: { sizes: { largest: 44, smallest: 28 }, roomySize: 34, head: 46, pad: 30, gap: 16 },
};
const bubble = { indent: 40, side: 26, pad: 18, gap: 16, radius: 28 };
const bubbleWidth = textWidth - bubble.indent - bubble.side;
const bubbleFrame = bubble.gap + bubble.pad * 2;
// The name stands beside a picture, which leaves the picture more height.
const picture = { widest: 440, least: 140, gap: 32, nameLine: 36 };

/** Several messages as a stack of cards, all in one text size. A reply is a green bubble inside the card of its message. */
export async function drawQuestions(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, questions: Question[]) {
	const pictures = await Promise.all(questions.map(({ image }) => (image ? loadPicture(image) : undefined)));
	const shownPictures = pictures.filter((shown) => !!shown);
	const { context, colors, fonts, write, block, wave } = await startStory(canvas, theme, figure, inboxCopy.image.invite);
	const { sizes, roomySize, head, pad, gap } = looks[questions.some(({ reply }) => reply) ? 'answered' : 'alone'];
	const written = questions.flatMap(({ image, body, reply }) => [...(image ? [] : [{ text: body, width: textWidth }]), ...(reply ? [{ text: reply, width: bubbleWidth }] : [])]);
	const frames = questions.reduce((total, { image, reply }) => total + pad * 2 + gap + (image ? 0 : head) + (reply ? bubbleFrame : 0), -gap);

	function layOutTexts(room: number) {
		for (let size = sizes.largest; ; size -= 2) {
			const texts = written.map(({ text, width }) => fitText(context, fonts.body, text, { largest: size, smallest: size }, room, width));
			const line = texts[0]?.line ?? 0;
			const fits = line && Math.floor(room / line);
			// Short texts stay whole, the long ones share what is left.
			let most = Math.max(...texts.map(({ lines }) => lines.length));
			const isWhole = texts.reduce((total, { lines }) => total + lines.length, 0) <= fits;
			if (!isWhole && size > sizes.smallest) continue;
			while (texts.reduce((total, { lines }) => total + Math.min(lines.length, most), 0) > fits) most--;
			return { size, line, texts: texts.map(({ lines }, index) => cutLines(context, lines, most, written[index].width)), isRoomy: isWhole && size >= roomySize };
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
	const writeLines = (lines: string[], left: number, y: number, color: string) => lines.forEach((text, row) => write(text, left, y + row * line, fonts.body(size), color));

	wave(scale);
	let top = cardTop(scale);
	questions.forEach((question, index) => {
		const shown = pictures[index];
		const box = shown && boxes.shift()!;
		const lines = box ? [] : texts.shift()!;
		const reply = question.reply ? texts.shift()! : [];
		const bodyHeight = box?.height ?? head + lines.length * line;
		const height = pad * 2 + bodyHeight + (reply.length ? bubbleFrame + reply.length * line : 0);
		block(card.left, top, card.width, height, colors.card, 44);
		if (box) writePicture(question, shown, box);
		else writeText(question, lines);
		if (reply.length) writeReply(reply, top + pad + bodyHeight + bubble.gap);
		top += height + gap;
	});

	function writeText({ alias, kind, sentAt }: Question, lines: string[]) {
		write(alias, textLeft, top + pad, fonts.label(26), colors.muted);
		write(`${kind} · ${storyTime(sentAt)}`, textLeft + textWidth, top + pad + 1, fonts.body(timeSize), colors.muted, 'right');
		writeLines(lines, textLeft, top + pad + head, colors.ink);
	}
	function writePicture({ alias, kind, sentAt }: Question, shown: HTMLImageElement, box: (typeof boxes)[number]) {
		drawPicture(context, shown, textLeft, top + pad, box);
		const left = textLeft + box.width + picture.gap;
		context.font = fonts.label(28);
		const names = wrapText(context, alias, textLeft + textWidth - left);
		names.forEach((text, row) => write(text, left, top + pad + 6 + row * picture.nameLine, fonts.label(28), colors.ink));
		const below = top + pad + 14 + names.length * picture.nameLine;
		write(kind, left, below, fonts.body(timeSize), colors.muted);
		write(storyTime(sentAt), left, below + 34, fonts.body(timeSize), colors.muted);
	}
	function writeReply(lines: string[], y: number) {
		const left = textLeft + bubble.indent;
		// The right side of the bubble stands a little outside the text column, the card has room there.
		block(left - bubble.side, y, bubbleWidth + bubble.side * 2, bubble.pad * 2 + lines.length * line, green.ground, bubble.radius);
		// A line has its spare room below the letters, half of it goes above them here.
		writeLines(lines, left, y + bubble.pad + (line - size) / 2, green.ink);
	}
}
