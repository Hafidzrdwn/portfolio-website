import { onBeforeUnmount, ref, watch } from 'vue';

const countMs = 800;

// Follows a number by counting to it, fast at first and slowing down at the end.
export function useCountTo(target: () => number) {
	const shown = ref(target());
	let frame = 0;

	watch(target, (to) => {
		cancelAnimationFrame(frame);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return void (shown.value = to);
		const from = shown.value;
		const start = performance.now();
		frame = requestAnimationFrame(function step(now) {
			const progress = Math.min(1, Math.max(0, now - start) / countMs);
			shown.value = Math.round(from + (to - from) * (1 - (1 - progress) ** 4));
			if (progress < 1) frame = requestAnimationFrame(step);
		});
	});
	onBeforeUnmount(() => cancelAnimationFrame(frame));

	return shown;
}
