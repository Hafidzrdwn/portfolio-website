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

export const cutLines = (lines: string[], count: number) => (lines.length > count ? [...lines.slice(0, count - 1), `${lines[count - 1]}…`] : lines);
