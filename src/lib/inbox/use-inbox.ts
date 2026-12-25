import { inboxMessages, readMessage, saveMessage, markShared, type InboxMessage } from './inbox';
import { clearNotifications } from './notify';
import { useOwner } from './use-owner';

/** The messages of the owner, and what the page can do with them. A change shows at once and is taken back when it does not arrive. */
export function useInbox(onLoad: () => void) {
	const { data: messages, ...owner } = useOwner(inboxMessages, {
		keepAs: 'messages',
		onLoad() {
			onLoad();
			clearNotifications();
		},
	});

	function change(id: string, changes: Partial<InboxMessage>) {
		messages.value = messages.value?.map((message) => (message.id === id ? { ...message, ...changes } : message));
	}
	const remove = (id: string) => (messages.value = messages.value?.filter((message) => message.id !== id));

	function read({ id, read }: InboxMessage) {
		if (read) return;
		change(id, { read: true });
		readMessage(id).catch(() => change(id, { read: false }));
	}
	function save({ id, saved }: InboxMessage) {
		change(id, { saved: !saved });
		saveMessage(id, !saved).catch(() => change(id, { saved }));
	}
	function shared(shown: InboxMessage[]) {
		for (const { id } of shown) change(id, { shared: true });
		markShared(shown.map(({ id }) => id)).catch(() => shown.forEach(({ id, shared }) => change(id, { shared })));
	}

	return { messages, ...owner, change, remove, read, save, shared };
}
