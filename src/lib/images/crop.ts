import { maxBytes, maxSide } from './limits';

export const shapes = ['original', 'wide', 'square'] as const;
export type Shape = (typeof shapes)[number];
export type Point = { x: number; y: number };
export type View = { shape: Shape; zoom: number; center: Point };
type Size = { width: number; height: number };

export const maxZoom = 4;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

const longest = 2;
export const ratioOf = ({ width, height }: Size, shape: Shape) => ({ original: clamp(width / height, 1 / longest, longest), wide: 4 / 3, square: 1 })[shape];

export function areaOf({ width, height }: Size, { shape, zoom, center }: View) {
	const ratio = ratioOf({ width, height }, shape);
	const areaWidth = Math.min(width, height * ratio) / zoom;
	const areaHeight = areaWidth / ratio;
	const x = clamp(center.x - areaWidth / 2, 0, width - areaWidth);
	const y = clamp(center.y - areaHeight / 2, 0, height - areaHeight);
	return { x, y, width: areaWidth, height: areaHeight, center: { x: x + areaWidth / 2, y: y + areaHeight / 2 } };
}

export function paint(canvas: HTMLCanvasElement, picture: ImageBitmap, view: View) {
	const { x, y, width, height } = areaOf(picture, view);
	const context = canvas.getContext('2d')!;
	context.fillStyle = '#fff';
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.imageSmoothingQuality = 'high';
	context.drawImage(picture, x, y, width, height, 0, 0, canvas.width, canvas.height);
}

export async function cut(picture: ImageBitmap, view: View): Promise<Blob | undefined> {
	const area = areaOf(picture, view);
	const shrink = Math.min(1, maxSide / Math.max(area.width, area.height));
	const sideOf = (length: number) => Math.max(1, Math.round(length * shrink));
	const canvas = Object.assign(document.createElement('canvas'), { width: sideOf(area.width), height: sideOf(area.height) });
	paint(canvas, picture, view);
	const encode = (type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
	for (const quality of [0.85, 0.7, 0.5]) {
		let file = await encode('image/webp', quality);
		if (file?.type !== 'image/webp') file = await encode('image/jpeg', quality);
		if (file && file.size <= maxBytes) return file;
	}
}
