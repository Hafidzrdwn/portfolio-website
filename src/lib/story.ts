import { inboxCopy } from '../data/inbox';
import { cutLines, wrapText } from './story-text';

export const storySize = { width: 1080, height: 1920 };
export type StoryTheme = 'dark' | 'light';
export type Story = { alias: string; kind: string; body: string; reply?: string; theme: StoryTheme; figure: HTMLImageElement };

// The picture leaves the site, so it keeps its own colors whatever theme the page has.
const palettes = {
	dark: { ground: '#0d0d0d', glow: '#14532d', card: '#ffffff', ink: '#111111', muted: '#6b6b6b', outside: '#ffffff', outsideMuted: '#ffffffb3' },
	light: { ground: '#f4f7f5', glow: '#a7e3bc', card: '#0d0d0d', ink: '#ffffff', muted: '#b3b3b3', outside: '#111111', outsideMuted: '#4b5563' },
};
const reply = { ground: '#22c55e', ink: '#052e16' };

// Instagram covers about 250px at the top and 340px at the bottom with its own controls.
const figure = { top: 250, width: 400, height: 320 };
const card = { left: 110, width: 860, pad: 60, head: 120 };
const footerTop = 1470;
const cardTop = figure.top + figure.height;
const replyGap = 28;
const replyHead = 56;
const lineHeight = 1.36;
const textWidth = card.width - card.pad * 2;

const familyOf = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--font-${name}`).trim();

/** The largest text that fits, cut off at the smallest size when even that is too long. */
function fitTexts(context: CanvasRenderingContext2D, font: (size: number) => string, { body, reply }: Story) {
	// Without a reply the space under the card stays free to answer in Instagram.
	const room = reply ? footerTop - 60 - cardTop : 640;
	const fixed = card.head + card.pad * 2 + (reply ? replyGap + replyHead + card.pad * 1.5 : 0);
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

export async function drawStory(canvas: HTMLCanvasElement, story: Story) {
	const [display, sans] = [familyOf('geist'), familyOf('inter')];
	const bodyFont = (size: number) => `500 ${size}px ${sans}`;
	await Promise.all([document.fonts.load(`600 40px ${display}`), document.fonts.load(bodyFont(40)), story.figure.decode()]);

	const { width, height } = storySize;
	const context = canvas.getContext('2d')!;
	const colors = palettes[story.theme];
	const write = (text: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') => {
		Object.assign(context, { font, fillStyle: color, textAlign: align });
		context.fillText(text, x, y);
	};
	const block = (x: number, y: number, blockWidth: number, blockHeight: number, color: string) => {
		context.fillStyle = color;
		context.beginPath();
		context.roundRect(x, y, blockWidth, blockHeight, 56);
		context.fill();
	};

	context.textBaseline = 'top';
	context.fillStyle = colors.ground;
	context.fillRect(0, 0, width, height);
	const glow = context.createRadialGradient(width, 0, 0, width, 0, 1300);
	glow.addColorStop(0, colors.glow);
	glow.addColorStop(1, `${colors.glow}00`);
	context.fillStyle = glow;
	context.fillRect(0, 0, width, height);

	const { size, line, lines, replyLines } = fitTexts(context, bodyFont, story);
	const cardHeight = card.head + card.pad * 2 + lines.length * line;
	const left = card.left + card.pad;

	const source = story.figure.naturalWidth / figure.width;
	context.drawImage(story.figure, 0, 0, figure.width * source, figure.height * source, 540, figure.top, figure.width, figure.height);
	block(card.left, cardTop, card.width, cardHeight, colors.card);
	write(inboxCopy.image.from, left, cardTop + card.pad, `500 28px ${sans}`, colors.muted);
	write(story.kind, card.left + card.width - card.pad, cardTop + card.pad, `500 28px ${sans}`, colors.muted, 'right');
	write(story.alias, left, cardTop + card.pad + 40, `600 40px ${display}`, colors.ink);
	lines.forEach((text, index) => write(text, left, cardTop + card.pad + card.head + index * line, bodyFont(size), colors.ink));

	if (replyLines.length) {
		const top = cardTop + cardHeight + replyGap;
		block(card.left, top, card.width, replyHead + card.pad * 1.5 + replyLines.length * line, reply.ground);
		write(inboxCopy.image.reply, left, top + card.pad * 0.75, `600 28px ${sans}`, reply.ink);
		replyLines.forEach((text, index) => write(text, left, top + card.pad * 0.75 + replyHead + index * line, bodyFont(size), reply.ink));
	}

	write(inboxCopy.image.invite, width / 2, footerTop, `500 32px ${sans}`, colors.outsideMuted, 'center');
	write(`${new URL(import.meta.env.SITE).hostname}/messages`, width / 2, footerTop + 48, `600 46px ${display}`, colors.outside, 'center');
}

export const storyFile = (canvas: HTMLCanvasElement) =>
	new Promise<File>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(new File([blob], 'pesan-anonim.png', { type: 'image/png' })) : reject()), 'image/png'));
