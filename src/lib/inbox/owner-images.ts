import type { StoredImage } from '@/lib/images/limits';
import type { Ticket } from '@/lib/images/upload';
import { call } from './owner-call';
import { accessToken } from './owner-session';

export const requestImage = () => call<Ticket>('request_image');

export async function cleanImages() {
	const token = await accessToken();
	if (token) await fetch('/api/images', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
}

export function cleanAfter(before: StoredImage[], after: StoredImage[]) {
	if (before.some(({ id }) => !after.some((image) => image.id === id))) cleanImages();
}
