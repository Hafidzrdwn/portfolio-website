import { RequestError, troubleOf } from '../supabase';
import type { StoredImage } from './limits';

export type UploadProblem = 'full' | 'limit' | 'unreadable' | 'failed';
export type Ticket = { id: string; error?: undefined } | { error: UploadProblem };
export class UploadError extends Error {
	constructor(readonly problem: UploadProblem) {
		super(problem);
	}
}

const previewOf = (file: Blob) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});

// A slow phone needs its time for 1.5 MB.
const patienceMs = 60_000;

let picked = 0;
/** Nothing is sent yet, so a picture that is taken out again never leaves the browser. */
export async function pickImage(file: Blob): Promise<StoredImage> {
	const { width, height } = await createImageBitmap(file);
	return { id: `new-${++picked}`, signature: '', width, height, preview: await previewOf(file), file };
}

/** Sends the picked pictures to the site's own server function, right before the text that needs them. One that arrived is not sent again. */
export async function sendImages(images: StoredImage[], requestTicket: () => Promise<Ticket>) {
	for (const image of images) {
		if (!image.file) continue;
		const ticket = await requestTicket();
		if (ticket.error) throw new UploadError(ticket.error);
		const response = await fetch(`/api/images/${ticket.id}`, { method: 'POST', body: image.file, headers: { 'Content-Type': image.file.type }, signal: AbortSignal.timeout(patienceMs) }).catch(() => undefined);
		if (!response && troubleOf() === 'offline') throw new RequestError('offline');
		const stored = response?.ok && (await response.json().catch(() => undefined));
		if (!stored) throw new UploadError('failed');
		Object.assign(image, stored, { file: undefined });
	}
}
