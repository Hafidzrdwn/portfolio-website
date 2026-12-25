import type { Kind } from '@/lib/messages/messages';
import { accessToken, isLoggedIn } from './owner-session';
import { post, type Args } from '@/lib/supabase';

export type InboxMessage = { id: string; sentAt: string; kind: Kind; body: string; alias: number; read: boolean; reply: string | null; shown: boolean; hearts: number; saved: boolean; shared: boolean };

export const maxReplyLength = 1200;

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
export const answerMessage = (message: string, answer: string, shown: boolean) => change('answer_message', { message, answer, shown });
export const saveMessage = (message: string, saved: boolean) => change('save_message', { message, saved });
export const markShared = (shared: string[]) => change('share_messages', { shared });
export const deleteMessage = (message: string) => change('delete_message', { message });
