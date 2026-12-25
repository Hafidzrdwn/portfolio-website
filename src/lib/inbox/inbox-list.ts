import { aliasName } from '@/data/aliases';
import { hasReply, type Kind } from '@/lib/messages/messages';
import type { InboxMessage } from './inbox';

export const views = {
	all: () => true,
	unread: ({ read }: InboxMessage) => !read,
	unanswered: (message: InboxMessage) => !hasReply(message),
	image: ({ bodyImage }: InboxMessage) => !!bodyImage,
	saved: ({ saved }: InboxMessage) => saved,
	shown: ({ shown }: InboxMessage) => shown,
	shared: ({ shared }: InboxMessage) => shared,
};
export type View = keyof typeof views;

const sorts = {
	newest: () => 0,
	oldest: (a: InboxMessage, b: InboxMessage) => a.sentAt.localeCompare(b.sentAt),
	hearts: (a: InboxMessage, b: InboxMessage) => b.hearts - a.hearts,
	unanswered: (a: InboxMessage, b: InboxMessage) => Number(hasReply(a)) - Number(hasReply(b)),
};
export type Sort = keyof typeof sorts;

export type InboxFilter = { view: View; kind: Kind | 'any'; search: string };

/** The messages arrive newest first, and equal ones keep that order. */
export const orderOf = (messages: InboxMessage[], sort: Sort) => messages.toSorted(sorts[sort]).map(({ id }) => id);

export function matches(message: InboxMessage, { view, kind, search }: InboxFilter) {
	if (!views[view](message) || (kind !== 'any' && message.kind !== kind)) return false;
	const text = `${aliasName(message.alias, 'id')} ${message.body} ${message.reply ?? ''}`.toLowerCase();
	return search.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}
