import { onBeforeUnmount, onMounted, ref } from 'vue';
import { cleanImages, InboxError, inboxMessages, readMessage, saveMessage, markShared, type InboxMessage, type Refusal } from './inbox';
import { finishLogin, logout } from './owner-session';

/** The messages of the owner, and what the page can do with them. A change shows at once and is taken back when it does not arrive. */
export function useInbox(onLoad: () => void) {
	const messages = ref<InboxMessage[]>();
	const refusal = ref<Refusal>();
	const loginRefused = ref(false);
	const loading = ref(false);

	async function load() {
		if (loading.value) return;
		loading.value = true;
		try {
			messages.value = await inboxMessages();
			refusal.value = undefined;
			onLoad();
		} catch (error) {
			refusal.value = error instanceof InboxError ? error.refusal : 'failed';
			// Messages on screen survive a lost connection, but not a lost session.
			if (refusal.value !== 'failed') messages.value = undefined;
		}
		loading.value = false;
	}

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

	async function leave() {
		await logout();
		messages.value = undefined;
		loginRefused.value = false;
		refusal.value = 'out';
	}

	const loadWhenBack = () => document.visibilityState === 'visible' && messages.value && load();
	onMounted(async () => {
		loginRefused.value = !(await finishLogin());
		document.addEventListener('visibilitychange', loadWhenBack);
		await load();
		if (messages.value) cleanImages();
	});
	onBeforeUnmount(() => document.removeEventListener('visibilitychange', loadWhenBack));

	return { messages, refusal, loginRefused, loading, load, change, remove, read, save, shared, leave };
}
