import { inboxCopy } from '@/data/inbox';
import { card, cardTop, green, startStory, textLeft, textWidth, type StoryTheme } from './story-canvas';
import { fitTitle } from './story-text';

const titleHeight = 285;
const titleSizes = { largest: 80, smallest: 48 };
const field = { gap: 48, height: 124, inset: 14, button: 190 };
const top = cardTop();

/** Invites to /messages. The space between the arrow and the address is for the link sticker of Instagram. */
export async function drawInvite(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, text: string) {
	const { image } = inboxCopy;
	const { context, colors, fonts, write, block, wave, pointToLink } = await startStory(canvas, theme, figure, image.orOpen);
	const { size, line, lines } = fitTitle(context, fonts.title, text, titleSizes, titleHeight);
	const fieldTop = top + card.pad + lines.length * line + field.gap;

	wave();
	block(card.left, top, card.width, fieldTop + field.height + card.pad - top, colors.card);
	lines.forEach((words, index) => write(words, textLeft, top + card.pad + index * line, fonts.title(size), colors.ink));
	block(textLeft, fieldTop, textWidth, field.height, colors.field, 36);
	write(image.placeholder, textLeft + 36, fieldTop + 44, fonts.body(34), colors.muted);
	const buttonLeft = textLeft + textWidth - field.inset - field.button;
	block(buttonLeft, fieldTop + field.inset, field.button, field.height - field.inset * 2, green.ground, 26);
	write(image.send, buttonLeft + field.button / 2, fieldTop + 44, fonts.label(34), green.ink, 'center');
	pointToLink(image.tap);
}
