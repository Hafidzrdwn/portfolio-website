import type { StoredImage } from '@/lib/images/limits';
import type { Ticket } from '@/lib/images/upload';
import type { ShownMessage } from '@/lib/messages/messages';
import type { Block } from '@/lib/rich-text/blocks';
import { accessToken, isLoggedIn } from './owner-session';
import { post, type Args } from '@/lib/supabase';

export type InboxMessage = ShownMessage & { read: boolean; shown: boolean; saved: boolean; shared: boolean };

export const maxReplyLength = 1200;
export const maxReplyImages = 3;

/** Nobody is signed in, the account is not the owner, or the request did not arrive. */
export type Refusal = 'out' | 'denied' | 'failed';
export class InboxError extends Error {
	constructor(readonly refusal: Refusal) {
		super(refusal);
	}
}

async function call<T>(name: string, args: Args = {}): Promise<T> {
	const token = await accessToken();
	if (!token) throw new InboxError(isLoggedIn() ? 'failed' : 'out');
	const response = await post(`/rest/v1/rpc/${name}`, args, token);
	if (response?.ok) return response.json();
	throw new InboxError(response?.status === 401 ? 'out' : response?.status === 403 ? 'denied' : 'failed');
}

export const inboxMessages = () => call<InboxMessage[]>('inbox_messages');

const change = async (name: string, args: Args) => {
	if (!(await call<boolean>(name, args))) throw new InboxError('failed');
};

export const readMessage = (message: string) => change('read_message', { message });
export const saveReply = (message: string, blocks: Block[], pictures: StoredImage[], shown: boolean) => change('save_reply', { message, blocks, pictures, shown });
export const requestImage = () => call<Ticket>('request_image');
export const saveMessage = (message: string, saved: boolean) => change('save_message', { message, saved });
export const markShared = (shared: string[]) => change('share_messages', { shared });
export const deleteMessage = (message: string) => change('delete_message', { message });

/** Has the server delete the pictures no reply uses any more. When it fails, the next visit tries again. */
export async function cleanImages() {
	const token = await accessToken();
	if (token) await fetch('/api/images', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
}
