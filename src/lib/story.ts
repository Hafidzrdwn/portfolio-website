import { inboxCopy } from '../data/inbox';
import { card, footerTop, green, startStory, textLeft, textWidth, type StoryTheme } from './story-canvas';
import { cutLines, wrapText } from './story-text';

export type Story = { alias: string; kind: string; body: string; reply?: string };

const cardHead = 120;
const replyGap = 28;
const replyHead = 56;
const lineHeight = 1.36;

/** The largest text that fits, cut off at the smallest size when even that is too long. */
function fitTexts(context: CanvasRenderingContext2D, font: (size: number) => string, { body, reply }: Story) {
	// Without a reply the space under the card stays free to answer in Instagram.
	const room = reply ? footerTop - 60 - card.top : 640;
	const fixed = cardHead + card.pad * 2 + (reply ? replyGap + replyHead + card.pad * 1.5 : 0);
	for (let size = 60; ; size -= 2) {
		context.font = font(size);
		const lines = wrapText(context, body, textWidth);
		const replyLines = reply ? wrapText(context, reply, textWidth) : [];
		const line = size * lineHeight;
		const fits = Math.floor((room - fixed) / line);
		if (lines.length + replyLines.length <= fits) return { size, line, lines, replyLines };
		if (size > 28) continue;
		const forReply = Math.min(replyLines.length, Math.max(Math.floor(fits / 2), fits - lines.length));
		return { size, line, lines: cutLines(lines, fits - forReply), replyLines: cutLines(replyLines, forReply) };
	}
}

export async function drawStory(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, story: Story) {
	const { image } = inboxCopy;
	const { context, colors, fonts, write, block } = await startStory(canvas, theme, figure, image.invite);
	const { size, line, lines, replyLines } = fitTexts(context, fonts.body, story);
	const cardHeight = cardHead + card.pad * 2 + lines.length * line;
	const headTop = card.top + card.pad;

	block(card.left, card.top, card.width, cardHeight, colors.card);
	write(image.from, textLeft, headTop, fonts.body(28), colors.muted);
	write(story.kind, textLeft + textWidth, headTop, fonts.body(28), colors.muted, 'right');
	write(story.alias, textLeft, headTop + 40, fonts.title(40), colors.ink);
	lines.forEach((text, index) => write(text, textLeft, headTop + cardHead + index * line, fonts.body(size), colors.ink));

	if (!replyLines.length) return;
	const replyTop = card.top + cardHeight + replyGap;
	block(card.left, replyTop, card.width, replyHead + card.pad * 1.5 + replyLines.length * line, green.ground);
	write(image.reply, textLeft, replyTop + card.pad * 0.75, fonts.label(28), green.ink);
	replyLines.forEach((text, index) => write(text, textLeft, replyTop + card.pad * 0.75 + replyHead + index * line, fonts.body(size), green.ink));
}
