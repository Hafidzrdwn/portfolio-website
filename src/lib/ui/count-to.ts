import { onBeforeUnmount, ref, watch } from 'vue';

const countMs = 800;

// Follows a number by counting to it, fast at first and slowing down at the end. countUp starts over from zero.
export function useCountTo(target: () => number) {
	const shown = ref(target());
	let frame = 0;

	function count(to: number) {
		cancelAnimationFrame(frame);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void (shown.value = to);
		const from = shown.value;
		const start = performance.now();
		frame = requestAnimationFrame(function step(now) {
			const progress = Math.min(1, Math.max(0, now - start) / countMs);
			shown.value = Math.round(from + (to - from) * (1 - (1 - progress) ** 4));
			if (progress < 1) frame = requestAnimationFrame(step);
		});
	}

	function countUp() {
		shown.value = 0;
		count(target());
	}

	watch(target, count);
	onBeforeUnmount(() => cancelAnimationFrame(frame));

	return { shown, countUp };
}
