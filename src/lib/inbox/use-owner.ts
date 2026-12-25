import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { isLocked, refusalOf, type Refusal } from './owner-call';
import { cleanImages } from './owner-images';
import { finishLogin, logout } from './owner-session';

/** What a page of the owner shows, with the login in front of it. A live page loads again when its tab comes back. */
export function useOwner<Data>(read: () => Promise<Data>, { isLive = true, onLoad = () => {} } = {}) {
	const data = shallowRef<Data>();
	const refusal = ref<Refusal>();
	const loginRefused = ref(false);
	const loading = ref(false);

	async function load() {
		if (loading.value) return;
		loading.value = true;
		try {
			data.value = await read();
			refusal.value = undefined;
			onLoad();
		} catch (error) {
			refusal.value = refusalOf(error);
			// What is on screen survives a lost connection, but not a lost session.
			if (isLocked(refusal.value)) data.value = undefined;
		}
		loading.value = false;
	}

	async function leave() {
		await logout();
		data.value = undefined;
		loginRefused.value = false;
		refusal.value = 'out';
	}

	const loadWhenBack = () => isLive && document.visibilityState === 'visible' && data.value && load();
	onMounted(async () => {
		loginRefused.value = !(await finishLogin());
		document.addEventListener('visibilitychange', loadWhenBack);
		await load();
		if (data.value) cleanImages();
	});
	onBeforeUnmount(() => document.removeEventListener('visibilitychange', loadWhenBack));

	return { data, refusal, loginRefused, loading, load, leave };
}
