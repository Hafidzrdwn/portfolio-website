import { textWidth } from './story-canvas';

const graphemes = new Intl.Segmenter();

/** Breaks a word that is wider than a whole line. */
function splitWord(context: CanvasRenderingContext2D, word: string, width: number) {
	const parts = [''];
	for (const { segment } of graphemes.segment(word)) {
		const longer = parts.at(-1) + segment;
		if (context.measureText(longer).width > width) parts.push(segment);
		else parts[parts.length - 1] = longer;
	}
	return parts;
}

export function wrapText(context: CanvasRenderingContext2D, text: string, width: number): string[] {
	return text.split('\n').flatMap((paragraph) => {
		const lines = [''];
		for (const word of paragraph.split(' ').flatMap((word) => splitWord(context, word, width))) {
			const longer = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
			if (context.measureText(longer).width > width) lines.push(word);
			else lines[lines.length - 1] = longer;
		}
		return lines;
	});
}

const lineHeight = 1.3;
export type Sizes = { largest: number; smallest: number };

/** The largest text that fits the height, or all lines at the smallest size when none does. */
export function fitText(context: CanvasRenderingContext2D, font: (size: number) => string, text: string, { largest, smallest }: Sizes, height: number, width = textWidth) {
	for (let size = largest; ; size -= 2) {
		context.font = font(size);
		const lines = wrapText(context, text, width);
		const line = size * lineHeight;
		if (lines.length * line <= height || size <= smallest) return { size, line, lines };
	}
}

const titleLineHeight = 1.16;
/** The largest title that fits the height. At the smallest size it is cut. */
export function fitTitle(context: CanvasRenderingContext2D, font: (size: number) => string, text: string, { largest, smallest }: Sizes, height: number) {
	for (let size = largest; ; size -= 4) {
		context.font = font(size);
		const lines = wrapText(context, text, textWidth);
		const line = size * titleLineHeight;
		const fits = Math.floor(height / line);
		if (lines.length <= fits || size <= smallest) return { size, line, lines: cutLines(context, lines, fits) };
	}
}

/** Keeps the first lines, and ends the last one with an ellipsis inside the text column. The font has to be set already. */
export function cutLines(context: CanvasRenderingContext2D, lines: string[], count: number, width = textWidth) {
	if (lines.length <= count) return lines;
	const last = [...graphemes.segment(lines[count - 1])].map(({ segment }) => segment);
	while (last.length && context.measureText(`${last.join('').trimEnd()}…`).width > width) last.pop();
	return [...lines.slice(0, count - 1), `${last.join('').trimEnd()}…`];
}
