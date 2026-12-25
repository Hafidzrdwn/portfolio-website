import type { StoredImage } from '@/lib/images/limits';
import { sendImages } from '@/lib/images/upload';
import { hasReply, type Reply, type ShownMessage } from '@/lib/messages/messages';
import type { LinkedNote } from '@/lib/resources/owner-resources';
import { plainText, type Block } from '@/lib/rich-text/blocks';
import { call, change } from './owner-call';
import { cleanAfter, requestImage } from './owner-images';

export type InboxMessage = ShownMessage & { read: boolean; shown: boolean; saved: boolean; shared: boolean; repliedAt: string | null; /** The sender asked to be told about the reply. */ awaited: boolean };

export type ReplyDraft = { blocks: Block[]; images: StoredImage[]; resource: LinkedNote | null };

export const maxReplyLength = 1200;
export const maxReplyImages = 3;

export const inboxMessages = () => call<InboxMessage[]>('inbox_messages');

export const readMessage = (message: string) => change('read_message', { message });
/** Returns what the message looks like afterwards. The time of a reply is that of the first one, as in the database. */
export async function saveReply(message: InboxMessage, { blocks, images: replyImages, resource: replyResource }: ReplyDraft, shown: boolean): Promise<Partial<InboxMessage>> {
	await sendImages(replyImages, requestImage);
	const text = plainText(blocks) || null;
	const reply: Reply = { reply: text, replyBlocks: text ? blocks : [], replyImages, replyResource };
	await change('save_reply', { message: message.id, blocks: reply.replyBlocks, pictures: replyImages.map(({ id }) => ({ id })), shown, resource: replyResource?.id ?? null });
	cleanAfter(message.replyImages, replyImages);
	const repliedAt = hasReply(message) ? message.repliedAt : new Date().toISOString();
	return { ...reply, shown, repliedAt: hasReply(reply) ? repliedAt : null, awaited: message.awaited && !hasReply(reply) };
}
export const saveMessage = (message: string, saved: boolean) => change('save_message', { message, saved });
export const markShared = (shared: string[]) => change('share_messages', { shared });
export async function deleteMessage({ id, bodyImage, replyImages }: InboxMessage) {
	await change('delete_message', { message: id });
	cleanAfter([...(bodyImage ? [bodyImage] : []), ...replyImages], []);
}
