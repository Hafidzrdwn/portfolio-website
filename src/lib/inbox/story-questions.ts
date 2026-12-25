import { inboxCopy } from '@/data/inbox';
import { card, cardsEnd, cardTop, figureScales, startStory, storyTime, textLeft, textWidth, timeSize, type StoryTheme } from './story-canvas';
import { cutLines, fitText } from './story-text';

export type Question = { alias: string; kind: string; body: string; sentAt: string };

export const maxQuestions = 4;
const sizes = { largest: 46, smallest: 32 };
const roomySize = 38;
const head = 58;
const pad = 40;
const gap = 20;

/** Up to four messages as a stack of cards, all in one text size. */
export async function drawQuestions(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, questions: Question[]) {
	const { context, colors, fonts, write, block, wave } = await startStory(canvas, theme, figure, inboxCopy.image.invite);
	const frames = questions.length * (head + pad * 2 + gap) - gap;

	function layOut(scale: number) {
		const room = cardsEnd - cardTop(scale) - frames;
		for (let size = sizes.largest; ; size -= 2) {
			const texts = questions.map(({ body }) => fitText(context, fonts.body, body, { largest: size, smallest: size }, room));
			const fits = Math.floor(room / texts[0].line);
			// Short messages stay whole, the long ones share what is left.
			let most = Math.max(...texts.map(({ lines }) => lines.length));
			const isWhole = texts.reduce((total, { lines }) => total + lines.length, 0) <= fits;
			if (!isWhole && size > sizes.smallest) continue;
			while (texts.reduce((total, { lines }) => total + Math.min(lines.length, most), 0) > fits) most--;
			return { scale, size, line: texts[0].line, texts: texts.map(({ lines }) => cutLines(context, lines, most)), roomy: isWhole && size >= roomySize };
		}
	}
	const layouts = figureScales.map(layOut);
	const { scale, size, line, texts } = layouts.find(({ roomy }) => roomy) ?? layouts.at(-1)!;

	wave(scale);
	let top = cardTop(scale);
	texts.forEach((lines, index) => {
		const height = head + pad * 2 + lines.length * line;
		block(card.left, top, card.width, height, colors.card, 44);
		write(questions[index].alias, textLeft, top + pad, fonts.label(26), colors.muted);
		write(`${questions[index].kind} · ${storyTime(questions[index].sentAt)}`, textLeft + textWidth, top + pad + 1, fonts.body(timeSize), colors.muted, 'right');
		lines.forEach((text, row) => write(text, textLeft, top + pad + head + row * line, fonts.body(size), colors.ink));
		top += height + gap;
	});
}
