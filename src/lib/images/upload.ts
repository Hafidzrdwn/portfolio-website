import type { StoredImage } from './limits';

export type UploadProblem = 'full' | 'limit' | 'unreadable' | 'failed';
export type Ticket = { id: string; error?: undefined } | { error: UploadProblem };

const previewOf = (file: Blob) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});

/** Sends a picture to the site's own server function, which passes it on. The key of the picture host stays there. */
export async function uploadImage(file: Blob, requestTicket: () => Promise<Ticket>): Promise<StoredImage | UploadProblem> {
	try {
		const ticket = await requestTicket();
		if (ticket.error) return ticket.error;
		const response = await fetch(`/api/images/${ticket.id}`, { method: 'POST', body: file, headers: { 'Content-Type': file.type } });
		if (!response.ok) return 'failed';
		const stored: StoredImage = await response.json();
		return stored.signature ? stored : { ...stored, preview: await previewOf(file) };
	} catch {
		return 'failed';
	}
}
