import type { StoredImage } from './limits';

export type Ticket = { id: string; error?: undefined } | { error: 'full' | 'limit' };
export type UploadProblem = 'full' | 'limit' | 'unreadable' | 'failed';

/** Sends a picture to the site's own server function, which passes it on. The key of the picture host stays there. */
export async function uploadImage(file: Blob, requestTicket: () => Promise<Ticket>): Promise<StoredImage | UploadProblem> {
	try {
		const ticket = await requestTicket();
		if (ticket.error) return ticket.error;
		const response = await fetch(`/api/images/${ticket.id}`, { method: 'POST', body: file, headers: { 'Content-Type': file.type } });
		return response.ok ? await response.json() : 'failed';
	} catch {
		return 'failed';
	}
}
