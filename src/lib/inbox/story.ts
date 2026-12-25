import { inboxCopy } from '@/data/inbox';
import { card, cardsEnd, cardTop, figureScales, green, startStory, storyTime, textLeft, textWidth, timeSize, type StoryTheme } from './story-canvas';
import { cutLines, fitText } from './story-text';

export type Story = { alias: string; kind: string; body: string; sentAt: string; reply?: string; repliedAt?: string; image?: string; onWeb: boolean };

const pad = 46;
const cardHead = 116;
const replyGap = 20;
const replyHead = 52;
const replyPad = 34;
// The size of the message depends on the message alone, a long reply never shrinks it.
const messageSizes = { largest: 44, smallest: 36 };
const messageHeight = 230;
const messageLinesWithReply = 6;
const replySizes = { largest: 40, smallest: 32 };
const roomyReply = 36;
const picture = { gap: 24, least: 240, radius: 28 };

async function loadPicture(address: string) {
	const image = Object.assign(new Image(), { src: address });
	await image.decode();
	return image;
}

export async function drawStory(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, story: Story) {
	const { image } = inboxCopy;
	const { context, colors, fonts, write, block, wave } = await startStory(canvas, theme, figure, image.invite);
	const photo = story.image ? await loadPicture(story.image) : undefined;
	const hasReply = !!(story.reply || photo);
	const { size, line, lines } = fitText(context, fonts.body, story.body, messageSizes, messageHeight);
	const cardFrame = cardHead + pad * 2;
	const replyFrame = replyGap + replyHead + replyPad * 2;

	function layOut(scale: number) {
		const room = cardsEnd - cardTop(scale) - cardFrame;
		context.font = fonts.body(size);
		const shown = cutLines(context, lines, hasReply ? messageLinesWithReply : Math.floor(room / line));
		const replyRoom = room - shown.length * line - replyFrame;
		const textRoom = photo ? replyRoom - picture.least - picture.gap : replyRoom;
		const reply = story.reply ? fitText(context, fonts.body, story.reply, replySizes, textRoom) : undefined;
		const roomy = photo ? false : reply ? reply.size >= roomyReply && reply.lines.length * reply.line <= textRoom : shown.length === lines.length;
		return { scale, shown, reply, replyRoom, textRoom, roomy };
	}
	const layouts = figureScales.map(layOut);
	const { scale, shown, reply, replyRoom, textRoom } = layouts.find(({ roomy }) => roomy) ?? layouts.at(-1)!;
	const top = cardTop(scale);
	const headTop = top + pad;
	const cardHeight = cardFrame + shown.length * line;

	wave(scale);
	block(card.left, top, card.width, cardHeight, colors.card);
	write(image.from, textLeft, headTop, fonts.body(28), colors.muted);
	write(`${story.kind} · ${storyTime(story.sentAt)}`, textLeft + textWidth, headTop + 3, fonts.body(timeSize), colors.muted, 'right');
	write(story.alias, textLeft, headTop + 40, fonts.title(40), colors.ink);
	shown.forEach((text, index) => write(text, textLeft, headTop + cardHead + index * line, fonts.body(size), colors.ink));

	if (!hasReply) return;
	const replyLines = reply ? cutReply(reply) : [];
	const textHeight = reply ? replyLines.length * reply.line : 0;
	const pictureTop = textHeight && textHeight + picture.gap;
	const shrink = photo ? Math.min(textWidth / photo.naturalWidth, (replyRoom - pictureTop) / photo.naturalHeight) : 0;
	const [photoWidth, photoHeight] = photo ? [photo.naturalWidth * shrink, photo.naturalHeight * shrink] : [0, 0];
	const contentHeight = photo ? pictureTop + photoHeight : textHeight;

	const replyTop = top + cardHeight + replyGap;
	const textTop = replyTop + replyPad;
	block(card.left, replyTop, card.width, replyFrame - replyGap + contentHeight, green.ground);
	write(image.reply, textLeft, textTop, fonts.label(28), green.ink);
	if (story.repliedAt) write(storyTime(story.repliedAt), textLeft + textWidth, textTop + 3, fonts.body(timeSize), green.muted, 'right');
	replyLines.forEach((text, index) => {
		const font = text === image.more ? fonts.label : fonts.body;
		write(text, textLeft, textTop + replyHead + index * reply!.line, font(reply!.size), green.ink);
	});
	if (!photo) return;
	const place = [textLeft + (textWidth - photoWidth) / 2, textTop + replyHead + pictureTop, photoWidth, photoHeight] as const;
	context.save();
	context.beginPath();
	context.roundRect(...place, picture.radius);
	context.clip();
	context.drawImage(photo, ...place);
	context.restore();

	function cutReply({ size, line, lines }: NonNullable<typeof reply>) {
		const fits = Math.max(1, Math.floor(textRoom / line));
		context.font = fonts.body(size);
		return lines.length > fits && fits > 1 && story.onWeb ? [...cutLines(context, lines, fits - 1), image.more] : cutLines(context, lines, fits);
	}
}
