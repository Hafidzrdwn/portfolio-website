import { inboxCopy } from '@/data/inbox';
import { card, cardsEnd, cardTop, figureScales, green, startStory, storyTime, textLeft, textWidth, timeSize, type StoryTheme } from './story-canvas';
import { drawPicture, fitPictures, loadPicture } from './story-picture';
import { cutLines, fitText } from './story-text';

export type Story = { alias: string; kind: string; sentAt: string; body?: string; bodyImage?: string; reply?: string; repliedAt?: string; replyImage?: string; resource?: string; onWeb: boolean };

const pad = 46;
const cardHead = 116;
const cardFrame = cardHead + pad * 2;
const replyGap = 20;
const replyHead = 52;
const replyPad = 34;
const replyFrame = replyGap + replyHead + replyPad * 2;
const partGap = 24;
// The size of the message depends on the message alone, a long reply never shrinks it.
const messageSizes = { largest: 44, smallest: 36 };
const messageHeight = 230;
const linesWithReply = { alone: 6, withPicture: 2 };
const replySizes = { largest: 40, smallest: 32 };
const roomyReply = 36;
const leastPicture = { alone: 240, shared: 150 };
const resource = { height: 104, pad: 28 };

const gapsBetween = (parts: unknown[]) => Math.max(0, parts.filter(Boolean).length - 1) * partGap;

export async function drawStory(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, story: Story) {
	const { image: copy } = inboxCopy;
	const [bodyPicture, replyPicture] = await Promise.all([story.bodyImage, story.replyImage].map((address) => (address ? loadPicture(address) : undefined)));
	const { context, colors, fonts, write, block, wave } = await startStory(canvas, theme, figure, copy.invite);
	const pictures = [bodyPicture, replyPicture].filter((picture) => !!picture);
	const least = pictures.length * (pictures.length > 1 ? leastPicture.shared : leastPicture.alone);
	const hasReply = !!(story.reply || replyPicture || story.resource);
	const message = story.body ? fitText(context, fonts.body, story.body, messageSizes, messageHeight) : undefined;
	const messageGaps = gapsBetween([message, bodyPicture]);
	const replyGaps = gapsBetween([story.reply, replyPicture, story.resource]);
	const fixed = cardFrame + messageGaps + (hasReply ? replyFrame + replyGaps : 0) + (story.resource ? resource.height : 0);

	function cutMessage(room: number) {
		if (!message) return [];
		context.font = fonts.body(message.size);
		const most = hasReply ? linesWithReply[bodyPicture ? 'withPicture' : 'alone'] : Math.floor(room / message.line);
		return cutLines(context, message.lines, most);
	}

	function layReply(room: number) {
		if (!story.reply) return { size: 0, lines: [], height: 0, isRoomy: true };
		const { size, line, lines } = fitText(context, fonts.body, story.reply, replySizes, room);
		const fits = Math.max(1, Math.floor(room / line));
		context.font = fonts.body(size);
		const shown = lines.length > fits && fits > 1 && story.onWeb ? [...cutLines(context, lines, fits - 1), copy.more] : cutLines(context, lines, fits);
		return { size, lines: shown, height: shown.length * line, isRoomy: size >= roomyReply && lines.length <= fits };
	}

	function layOut(scale: number) {
		const room = cardsEnd - cardTop(scale) - fixed;
		const messageLines = cutMessage(room - least);
		const linesHeight = messageLines.length * (message?.line ?? 0);
		const reply = layReply(room - least - linesHeight);
		const { boxes, isWhole } = fitPictures(pictures, textWidth, room - linesHeight - reply.height);
		const isRoomy = isWhole && reply.isRoomy && (hasReply || messageLines.length === (message?.lines.length ?? 0));
		return { scale, messageLines, linesHeight, reply, boxes, isRoomy };
	}
	const layouts = figureScales.map(layOut);
	const { scale, messageLines, linesHeight, reply, boxes } = layouts.find(({ isRoomy }) => isRoomy) ?? layouts.at(-1)!;
	const [bodyBox, replyBox] = [bodyPicture && boxes[0], replyPicture && boxes.at(-1)];
	const placePicture = (picture: HTMLImageElement, y: number, box: (typeof boxes)[number]) => drawPicture(context, picture, textLeft + (textWidth - box.width) / 2, y, box);

	const top = cardTop(scale);
	const headTop = top + pad;
	const cardHeight = cardFrame + linesHeight + messageGaps + (bodyBox?.height ?? 0);
	wave(scale);
	block(card.left, top, card.width, cardHeight, colors.card);
	write(copy.from, textLeft, headTop, fonts.body(28), colors.muted);
	write(`${story.kind} · ${storyTime(story.sentAt)}`, textLeft + textWidth, headTop + 3, fonts.body(timeSize), colors.muted, 'right');
	write(story.alias, textLeft, headTop + 40, fonts.title(40), colors.ink);
	messageLines.forEach((text, index) => write(text, textLeft, headTop + cardHead + index * message!.line, fonts.body(message!.size), colors.ink));
	if (bodyPicture) placePicture(bodyPicture, headTop + cardHead + linesHeight + messageGaps, bodyBox!);
	if (!hasReply) return;

	const replyTop = top + cardHeight + replyGap;
	const textTop = replyTop + replyPad;
	const contentHeight = reply.height + (replyBox?.height ?? 0) + (story.resource ? resource.height : 0) + replyGaps;
	block(card.left, replyTop, card.width, replyHead + replyPad * 2 + contentHeight, green.ground);
	write(copy.reply, textLeft, textTop, fonts.label(28), green.ink);
	if (story.repliedAt) write(storyTime(story.repliedAt), textLeft + textWidth, textTop + 3, fonts.body(timeSize), green.muted, 'right');
	let y = textTop + replyHead;
	reply.lines.forEach((text, index) => write(text, textLeft, y + (index * reply.height) / reply.lines.length, (text === copy.more ? fonts.label : fonts.body)(reply.size), green.ink));
	if (story.reply) y += reply.height + partGap;
	if (replyPicture) {
		placePicture(replyPicture, y, replyBox!);
		y += replyBox!.height + partGap;
	}
	if (story.resource) drawResourceCard(story.resource);

	function drawResourceCard(title: string) {
		const width = textWidth - resource.pad * 2;
		block(textLeft, y, textWidth, resource.height, green.field, resource.pad);
		write(copy.resource, textLeft + resource.pad, y + 20, fonts.body(22), green.muted);
		context.font = fonts.label(30);
		// A title is one line here, cut where the card ends.
		const [line] = context.measureText(title).width > width ? cutLines(context, [title, ''], 1, width) : [title];
		write(line, textLeft + resource.pad, y + 50, fonts.label(30), green.ink);
	}
}
