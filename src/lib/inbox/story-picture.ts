const radius = 28;
type Box = { width: number; height: number };

export async function loadPicture(address: string) {
	const image = Object.assign(new Image(), { src: address });
	await image.decode();
	return image;
}

/** Every picture gets an equal part of the height, and what a wide one leaves over goes to the others. */
export function fitPictures(pictures: HTMLImageElement[], width: number, room: number) {
	const wanted = pictures.map(({ naturalWidth, naturalHeight }) => (width * naturalHeight) / naturalWidth);
	const heights = [...wanted];
	let left = Math.max(0, room);
	const lowestFirst = [...wanted.keys()].sort((a, b) => wanted[a] - wanted[b]);
	lowestFirst.forEach((index, done) => {
		heights[index] = Math.min(wanted[index], left / (pictures.length - done));
		left -= heights[index];
	});
	const boxes: Box[] = heights.map((height, index) => ({ width: (width * height) / wanted[index], height }));
	return { boxes, isWhole: heights.every((height, index) => height === wanted[index]) };
}

export function drawPicture(context: CanvasRenderingContext2D, picture: HTMLImageElement, x: number, y: number, { width, height }: Box) {
	context.save();
	context.beginPath();
	context.roundRect(x, y, width, height, radius);
	context.clip();
	context.drawImage(picture, x, y, width, height);
	context.restore();
}
