import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

const cache = new Map<string, Promise<string>>();

async function shrink(path: string) {
	const tiny = await sharp(path).resize(32).blur(2).webp({ quality: 30 }).toBuffer();
	return `url(data:image/webp;base64,${tiny.toString('base64')})`;
}

/** A blurred photo 32 pixels wide as a CSS background, small enough to travel inside the HTML. */
export function placeholderOf(image: ImageMetadata) {
	const { fsPath } = image as ImageMetadata & { fsPath: string };
	if (!cache.has(fsPath)) cache.set(fsPath, shrink(fsPath));
	return cache.get(fsPath)!;
}
