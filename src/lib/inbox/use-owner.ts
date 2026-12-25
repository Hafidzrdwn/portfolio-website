import { onBeforeUnmount, onMounted, ref } from 'vue';
import { dropAll, keptRef, type KeptName } from './kept';
import { isLocked, refusalOf, type Refusal } from './owner-call';
import { stopNotifying } from './notify';
import { cleanImages } from './owner-images';
import { finishLogin, logout } from './owner-session';
import { warmTabs } from './owner-tabs';

let isCleaned = false;

/** What a page of the owner shows, with the login in front of it. A live page loads again when its tab comes back. */
export function useOwner<Data>(read: () => Promise<Data>, { keepAs, isLive = true, onLoad = () => {} }: { keepAs?: KeptName; isLive?: boolean; onLoad?: () => void } = {}) {
	const data = keptRef<Data>(keepAs);
	const refusal = ref<Refusal>();
	const loginRefused = ref(false);
	const loading = ref(false);

	async function load() {
		if (loading.value) return;
		loading.value = true;
		try {
			let before: Data | undefined;
			let fresh: Data;
			// An answer from before a change on screen would take that change back.
			do {
				before = data.value;
				fresh = await read();
			} while (data.value !== before);
			data.value = fresh;
			refusal.value = undefined;
			onLoad();
		} catch (error) {
			refusal.value = refusalOf(error);
			// What is on screen survives a lost connection, but not a lost session.
			if (isLocked(refusal.value)) forget();
		}
		loading.value = false;
	}

	function forget() {
		data.value = undefined;
		dropAll();
	}

	async function leave() {
		await stopNotifying();
		await logout();
		forget();
		loginRefused.value = false;
		refusal.value = 'out';
	}

	const loadWhenBack = () => isLive && document.visibilityState === 'visible' && data.value && load();
	onMounted(async () => {
		loginRefused.value = !(await finishLogin());
		document.addEventListener('visibilitychange', loadWhenBack);
		// The worker calls when a notification arrives while the page is open.
		navigator.serviceWorker?.addEventListener('message', loadWhenBack);
		await load();
		if (!data.value || refusal.value) return;
		warmTabs();
		if (!isCleaned) cleanImages();
		isCleaned = true;
	});
	onBeforeUnmount(() => {
		document.removeEventListener('visibilitychange', loadWhenBack);
		navigator.serviceWorker?.removeEventListener('message', loadWhenBack);
	});

	return { data, refusal, loginRefused, loading, load, leave };
}
