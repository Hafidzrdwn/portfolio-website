import { onBeforeUnmount, onMounted, shallowRef } from 'vue';

/** Chrome and Edge hand this out while the inbox is not installed. Other browsers never do. */
interface InstallOffer extends Event {
	prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
	interface Window {
		installOffer?: InstallOffer;
	}
}

const laterKey = 'inbox-install-later';
const pause = 24 * 60 * 60 * 1000;
const isPaused = () => Date.now() - Number(localStorage.getItem(laterKey)) < pause;

export function useInstall() {
	const offer = shallowRef<InstallOffer>();
	// InboxLayout.astro keeps the offer, because it can come before this code is loaded.
	const show = () => (offer.value = isPaused() ? undefined : window.installOffer);
	const forget = () => (offer.value = window.installOffer = undefined);

	function later() {
		localStorage.setItem(laterKey, String(Date.now()));
		offer.value = undefined;
	}

	async function install() {
		const asked = offer.value;
		// An offer works once. After a no, the browser hands out a new one.
		forget();
		if ((await asked?.prompt())?.outcome === 'dismissed') later();
	}

	onMounted(() => {
		show();
		addEventListener('beforeinstallprompt', show);
		addEventListener('appinstalled', forget);
	});
	onBeforeUnmount(() => {
		removeEventListener('beforeinstallprompt', show);
		removeEventListener('appinstalled', forget);
	});

	return { offer, install, later };
}
