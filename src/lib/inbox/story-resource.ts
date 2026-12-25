import { card, cardTop, figureScales, startStory, tapEnd, textLeft, textWidth, timeSize, type StoryTheme } from './story-canvas';
import { cutLines, fitText, fitTitle, wrapText } from './story-text';

export type ResourceStory = { title: string; summary: string; tags: string[]; day: string; address: string };
export type ResourceStoryCopy = { from: string; tap: string; more: string };

const head = 62;
const titleSizes = { largest: 76, smallest: 48 };
const titleHeight = 270;
const summarySizes = { largest: 38, smallest: 30 };
const summaryGap = 26;
const tagSize = 28;
const tagLine = 40;
const tagGap = 30;

/** Shares one resource. The space between the arrow and the address is for the link sticker of Instagram. */
export async function drawResource(canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement, { title, summary, tags, day, address }: ResourceStory, copy: ResourceStoryCopy) {
	const { context, colors, fonts, write, block, wave, pointToLink } = await startStory(canvas, theme, figure, copy.more, address);
	const heading = fitTitle(context, fonts.title, title, titleSizes, titleHeight);
	context.font = fonts.label(tagSize);
	const tagLines = cutLines(context, tags.length ? wrapText(context, tags.map((tag) => `#${tag}`).join('  '), textWidth) : [], 2);
	const tagsHeight = tagLines.length && tagGap + tagLines.length * tagLine;
	const fixed = card.pad * 2 + head + heading.lines.length * heading.line + summaryGap + tagsHeight;

	function layOut(scale: number) {
		const room = tapEnd - cardTop(scale) - fixed;
		const { size, line, lines } = fitText(context, fonts.body, summary, summarySizes, room);
		const fits = Math.max(1, Math.floor(room / line));
		context.font = fonts.body(size);
		return { scale, size, line, lines: cutLines(context, lines, fits), isWhole: lines.length <= fits };
	}
	const layouts = figureScales.map(layOut);
	const { scale, size, line, lines } = layouts.find(({ isWhole }) => isWhole) ?? layouts.at(-1)!;

	const top = cardTop(scale);
	let y = top + card.pad;
	wave(scale);
	block(card.left, top, card.width, fixed + lines.length * line, colors.card);
	write(copy.from, textLeft, y, fonts.label(28), colors.muted);
	write(day, textLeft + textWidth, y + 3, fonts.body(timeSize), colors.muted, 'right');
	y += head;
	heading.lines.forEach((text, index) => write(text, textLeft, y + index * heading.line, fonts.title(heading.size), colors.ink));
	y += heading.lines.length * heading.line + summaryGap;
	lines.forEach((text, index) => write(text, textLeft, y + index * line, fonts.body(size), colors.muted));
	y += lines.length * line + tagGap;
	tagLines.forEach((text, index) => write(text, textLeft, y + index * tagLine, fonts.label(tagSize), colors.ink));
	pointToLink(copy.tap);
}
