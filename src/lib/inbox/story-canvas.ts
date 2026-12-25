import { inboxCopy } from '@/data/inbox';

export const storySize = { width: 1080, height: 1920 };
export type StoryTheme = 'dark' | 'light';

// The picture leaves the site, so it keeps its own colors whatever theme the page has.
const palettes = {
	dark: { ground: '#0d0d0d', glow: '#14532d', card: '#ffffff', field: '#f1f3f2', ink: '#111111', muted: '#6b6b6b', outside: '#ffffff', outsideMuted: '#ffffffb3' },
	light: { ground: '#f4f7f5', glow: '#a7e3bc', card: '#0d0d0d', field: '#262626', ink: '#ffffff', muted: '#b3b3b3', outside: '#111111', outsideMuted: '#4b5563' },
};
export const green = { ground: '#22c55e', field: '#052e161f', ink: '#052e16', muted: '#052e16bf' };

// Instagram covers about 250px at the top and 340px at the bottom with its own controls.
const figure = { top: 250, width: 400, height: 320 };
/** How large the waving figure is. The small one leaves more room for text. */
export const figureScales = [1, 0.6] as const;
export const cardTop = (scale = 1) => figure.top + figure.height * scale;
export const card = { left: 110, width: 860, pad: 60 };
export const textLeft = card.left + card.pad;
export const textWidth = card.width - card.pad * 2;
const footerTop = 1470;
export const cardsEnd = footerTop - 60;
export const timeSize = 24;
/** Where the hint for the link sticker of Instagram stands. The space below it is for the sticker. */
const tapTop = 1210;
export const tapEnd = tapTop - 20;
export const storyTime = (iso: string) => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });

const familyOf = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--font-${name}`).trim();

/** Paints what every story shares, and gives the brushes for the rest. */
export async function startStory(canvas: HTMLCanvasElement, theme: StoryTheme, waving: HTMLImageElement, addressLabel: string, address = inboxCopy.image.address) {
	const [display, sans] = [familyOf('geist'), familyOf('inter')];
	const fonts = { title: (size: number) => `600 ${size}px ${display}`, body: (size: number) => `500 ${size}px ${sans}`, label: (size: number) => `600 ${size}px ${sans}` };
	await Promise.all([document.fonts.load(fonts.title(40)), document.fonts.load(fonts.body(40)), waving.decode()]);

	const { width, height } = storySize;
	const context = canvas.getContext('2d')!;
	const colors = palettes[theme];
	const write = (text: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') => {
		Object.assign(context, { font, fillStyle: color, textAlign: align });
		context.fillText(text, x, y);
	};
	const block = (x: number, y: number, blockWidth: number, blockHeight: number, color: string, radius = 56) => {
		context.fillStyle = color;
		context.beginPath();
		context.roundRect(x, y, blockWidth, blockHeight, radius);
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

	// The figure stands on the first card, so its right side stays in place at every size.
	const wave = (scale = 1) => {
		const source = waving.naturalWidth / figure.width;
		context.drawImage(waving, 0, 0, figure.width * source, figure.height * source, 540 + figure.width * (1 - scale), figure.top, figure.width * scale, figure.height * scale);
	};
	write(addressLabel, width / 2, footerTop, fonts.body(32), colors.outsideMuted, 'center');
	write(address, width / 2, footerTop + 48, fonts.title(46), colors.outside, 'center');
	const pointToLink = (hint: string) => {
		const middle = width / 2;
		write(hint, middle, tapTop, fonts.label(38), colors.outside, 'center');
		Object.assign(context, { strokeStyle: green.ground, lineWidth: 8, lineCap: 'round', lineJoin: 'round' });
		context.stroke(new Path2D(`M${middle - 26} ${tapTop + 74}l26 26l26 -26`));
	};
	return { context, colors, fonts, write, block, wave, pointToLink };
}
