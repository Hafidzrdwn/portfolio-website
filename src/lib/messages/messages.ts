import type { useTranslations } from '@/i18n';
import type { StoredImage } from '@/lib/images/limits';
import type { Ticket, UploadProblem } from '@/lib/images/upload';
import type { LinkedNote } from '@/lib/resources/owner-resources';
import { blocksOf, type Block } from '@/lib/rich-text/blocks';
import { request } from '@/lib/supabase';

export const kinds = ['hello', 'message', 'idea', 'critique', 'advice'] as const;
export type Kind = (typeof kinds)[number];
export type MessagesCopy = ReturnType<typeof useTranslations>['messages'];
export type Mistake = keyof MessagesCopy['form']['errors'];
export type Closed = keyof MessagesCopy['form']['closed'];
type SendAnswer = { alias: number; receipt: string; error?: undefined } | { error: Mistake | Closed | 'failed' };
export type Room = { messages: 'open' | Closed; images: 'open' | Extract<UploadProblem, Closed> };
export type Reply = { reply: string | null; replyBlocks: Block[] | null; replyImages: StoredImage[]; replyResource: LinkedNote | null };
export type ShownMessage = Reply & { id: string; sentAt: string; kind: Kind; body: string; bodyBlocks: Block[] | null; bodyImage: StoredImage | null; alias: number; hearts: number };
export type OwnMessage = Reply & Pick<ShownMessage, 'sentAt' | 'kind' | 'body' | 'bodyBlocks' | 'alias'> & { receipt: string; repliedAt: string | null; awaited: boolean };

export const replyBlocksOf = ({ reply, replyBlocks }: Reply) => replyBlocks ?? blocksOf(reply);
export const bodyBlocksOf = ({ body, bodyBlocks }: Pick<ShownMessage, 'body' | 'bodyBlocks'>) => bodyBlocks ?? blocksOf(body);
export const hasReply = ({ reply, replyImages, replyResource }: Reply) => !!reply || !!replyImages.length || !!replyResource;

export const hasLink = (text: string) => /https?:|www\.|[\p{L}\p{N}-]\.((com|net|org|info|xyz|top|shop|site|online|link|click|store|ru|cn|ly|gg)(?![\p{L}\p{N}_])|[a-z]{2,}\/[\p{L}\p{N}])/iu.test(text);

export const maxLength = 500;
export const maxImages = 1;
export const kindDot: Record<Kind, string> = { hello: 'bg-success', message: 'bg-info', idea: 'bg-building', critique: 'bg-flag-red', advice: 'bg-term-dir' };

export const sendMessage = (kind: Kind, blocks: Block[], images: StoredImage[], trap: string) => request<SendAnswer>('send_message', { kind, blocks, picture: images[0]?.id ?? null, trap });
export const requestGuestImage = () => request<Ticket>('request_guest_image');
export const messageRoom = () => request<Room>('message_room');
export const shownMessages = () => request<ShownMessage[]>('shown_messages');
export const ownMessages = (receipts: string[]) => request<OwnMessage[]>('my_replies', { receipts });
export const awaitReply = (receipt: string, device: string | null) => request<boolean>('await_reply', { receipt, device });

export function sentTime(iso: string, locale: string) {
	const sentAt = new Date(iso);
	return `${sentAt.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}, ${sentAt.toLocaleTimeString('en-GB', { timeStyle: 'short' })}`;
}
