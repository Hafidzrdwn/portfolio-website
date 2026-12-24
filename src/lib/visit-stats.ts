import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { Span, VisitStats } from './stats';
import { ask } from './supabase';

const refreshMs = 60_000;
// Outlives a language switch, so the other language opens with its numbers in place.
const known = new Map<Span, VisitStats>();
let lastSpan: Span = 'month';

export const isSample = () => import.meta.env.DEV && new URLSearchParams(location.search).has('demo');

async function fetchStats(span: Span) {
	if (import.meta.env.DEV && isSample()) return (await import('./stats-sample')).sampleStats(span);
	return ask<VisitStats>('visit_stats', { span });
}

export function useVisitStats() {
	const span = ref<Span>('month');
	const stats = shallowRef<VisitStats>();
	const failed = ref(false);
	let timer: ReturnType<typeof setInterval> | undefined;

	async function load() {
		const wanted = span.value;
		if (known.has(wanted)) stats.value = known.get(wanted);
		const latest = await fetchStats(wanted);
		if (wanted !== span.value) return;
		failed.value = !latest && !stats.value;
		if (!latest || JSON.stringify(latest) === JSON.stringify(stats.value)) return;
		known.set(wanted, latest);
		stats.value = latest;
	}

	watch(span, (picked) => {
		lastSpan = picked;
		load();
	});
	onMounted(() => {
		if (span.value === lastSpan) load();
		span.value = lastSpan;
		timer = setInterval(() => document.hidden || load(), refreshMs);
	});
	onBeforeUnmount(() => clearInterval(timer));

	return { span, stats, failed, load };
}
