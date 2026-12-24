// Draws the strips behind blend-* from the colour tokens in tokens.css. Run `npm run blend` after changing one of them.
// They are pictures because Firefox scrolls a stretched picture smoothly and a CSS gradient of this size does not.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const height = 64;
const greenAt = 0.41;
const greenShare = 0.05;

const css = await readFile(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
// The light value of a token comes first in the file, the dark one second.
const tokens = (name) => [...css.matchAll(new RegExp(`--pf-${name}: #([0-9a-f]{6})`, 'g'))].map(([, hex]) => [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16)));
const mix = (from, to, share) => from.map((value, channel) => value + (to[channel] - value) * share);

for (const [index, theme] of ['light', 'dark'].entries()) {
	const [bg, subtle] = [tokens('bg')[index], tokens('bg-subtle')[index]];
	const green = tokens('success')[index] ?? tokens('success')[0];
	for (const [name, above, own] of [['bg-bg', bg, bg], ['bg-subtle', bg, subtle], ['subtle-bg', subtle, bg]]) {
		const tint = mix(own, green, greenShare);
		const rows = Array.from({ length: height }, (_, row) => {
			const at = row / (height - 1);
			return at < greenAt ? mix(above, tint, at / greenAt) : mix(tint, own, (at - greenAt) / (1 - greenAt));
		});
		const file = new URL(`../src/assets/blend/${name}-${theme}.png`, import.meta.url);
		await sharp(Buffer.from(rows.flat().map(Math.round)), { raw: { width: 1, height, channels: 3 } }).png().toFile(fileURLToPath(file));
	}
}
