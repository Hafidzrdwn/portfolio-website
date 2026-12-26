import { nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import type { ActivityDay } from './activity';

const sinkMs = 260;

export function useSkylineSwap(days: () => ActivityDay[], root: () => Element | undefined) {
	const shown = shallowRef(days());
	const standing = ref(true);
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function rebuild() {
		shown.value = days();
		await nextTick();
		// Forces a layout, or the sunken blocks would skip the rise.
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
