import { maxBytes, maxSide } from './limits';

export const ratios = { wide: 4 / 3, square: 1 };
export type Ratio = keyof typeof ratios;
export type Point = { x: number; y: number };
export type View = { ratio: Ratio; zoom: number; center: Point };
type Size = { width: number; height: number };

export const maxZoom = 4;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The part of the picture inside the frame. It never reaches past an edge. */
export function areaOf({ width, height }: Size, { ratio, zoom, center }: View) {
	const areaWidth = Math.min(width, height * ratios[ratio]) / zoom;
	const areaHeight = areaWidth / ratios[ratio];
	const x = clamp(center.x - areaWidth / 2, 0, width - areaWidth);
	const y = clamp(center.y - areaHeight / 2, 0, height - areaHeight);
	return { x, y, width: areaWidth, height: areaHeight, center: { x: x + areaWidth / 2, y: y + areaHeight / 2 } };
}

export function paint(canvas: HTMLCanvasElement, picture: ImageBitmap, view: View) {
	const { x, y, width, height } = areaOf(picture, view);
	const context = canvas.getContext('2d')!;
	// Clear parts would turn black in a JPEG.
	context.fillStyle = '#fff';
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.imageSmoothingQuality = 'high';
	context.drawImage(picture, x, y, width, height, 0, 0, canvas.width, canvas.height);
}

/** The cut picture, small enough to send. Drawing it anew also drops the place and the camera a photo carries. */
export async function cut(picture: ImageBitmap, view: View): Promise<Blob | undefined> {
	const width = Math.round(Math.min(maxSide, areaOf(picture, view).width));
	const canvas = Object.assign(document.createElement('canvas'), { width, height: Math.round(width / ratios[view.ratio]) });
	paint(canvas, picture, view);
	const encode = (type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
	for (const quality of [0.85, 0.7, 0.5]) {
		let file = await encode('image/webp', quality);
		// Safari cannot write WebP and hands back a PNG.
		if (file?.type !== 'image/webp') file = await encode('image/jpeg', quality);
		if (file && file.size <= maxBytes) return file;
	}
}
