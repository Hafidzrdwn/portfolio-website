import { nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import type { ActivityDay } from './activity';

// Long enough for the last block to be gone, see the sinking times in ActivityBlocks.
const sinkMs = 260;

// New days arrive like a new city: the old blocks sink into the ground first, then the new ones rise.
export function useSkylineSwap(days: () => ActivityDay[], root: () => Element | undefined) {
	const shown = shallowRef(days());
	const standing = ref(true);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function rebuild() {
		shown.value = days();
		await nextTick();
		// Measuring makes the browser take in the sunken blocks, without it they would skip the rise.
		root()?.getBoundingClientRect();
		standing.value = true;
	}

	watch(days, () => {
		clearTimeout(timer);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return rebuild();
		standing.value = false;
		timer = setTimeout(rebuild, sinkMs);
	});
	onBeforeUnmount(() => clearTimeout(timer));

	return { shown, standing };
}
