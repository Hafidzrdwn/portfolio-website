import { inboxCopy } from '@/data/inbox';
import { card, cardTop, green, startStory, storySize, textLeft, textWidth, type StoryTheme } from './story-canvas';
import { cutLines, wrapText } from './story-text';

const titleHeight = 285;
const lineHeight = 1.16;
const field = { gap: 48, height: 124, inset: 14, button: 190 };
const tapTop = 1210;
const top = cardTop();

function fitTitle(context: CanvasRenderingContext2D, font: (size: number) => string, text: string) {
	for (let size = 80; ; size -= 4) {
		context.font = font(size);
		const lines = wrapText(context, text, textWidth);
		const line = size * lineHeight;
		const fits = Math.floor(titleHeight / line);
		if (lines.length <= fits || size <= 48) return { size, line, lines: cutLines(context, lines, fits) };
	}
}

/** Invites to /messages. The space between the arrow and the address is for the link sticker of Instagram. */
export async function drawInvite(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, text: string) {
	const { image } = inboxCopy;
	const { context, colors, fonts, write, block, wave } = await startStory(canvas, theme, figure, image.orOpen);
	const { size, line, lines } = fitTitle(context, fonts.title, text);
	const fieldTop = top + card.pad + lines.length * line + field.gap;

	wave();
	block(card.left, top, card.width, fieldTop + field.height + card.pad - top, colors.card);
	lines.forEach((words, index) => write(words, textLeft, top + card.pad + index * line, fonts.title(size), colors.ink));
	block(textLeft, fieldTop, textWidth, field.height, colors.field, 36);
	write(image.placeholder, textLeft + 36, fieldTop + 44, fonts.body(34), colors.muted);
	const buttonLeft = textLeft + textWidth - field.inset - field.button;
	block(buttonLeft, fieldTop + field.inset, field.button, field.height - field.inset * 2, green.ground, 26);
	write(image.send, buttonLeft + field.button / 2, fieldTop + 44, fonts.label(34), green.ink, 'center');

	const middle = storySize.width / 2;
	write(image.tap, middle, tapTop, fonts.label(38), colors.outside, 'center');
	Object.assign(context, { strokeStyle: green.ground, lineWidth: 8, lineCap: 'round', lineJoin: 'round' });
	context.stroke(new Path2D(`M${middle - 26} ${tapTop + 74}l26 26l26 -26`));
}
