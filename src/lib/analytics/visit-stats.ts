import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import type { Span, VisitStats } from './stats';
import { RequestError, request, type Trouble } from '@/lib/supabase';

const refreshMs = 60_000;
// Outlives a language switch, so the other language opens with its numbers in place.
const known = new Map<Span, VisitStats>();
let lastSpan: Span = 'month';

export function useVisitStats() {
	const span = ref<Span>('month');
	const stats = shallowRef<VisitStats>();
	const trouble = ref<Trouble>();
	let timer: ReturnType<typeof setInterval> | undefined;

	async function load() {
		const wanted = span.value;
		if (known.has(wanted)) stats.value = known.get(wanted);
		const latest = await request<VisitStats>('visit_stats', { span: wanted }).catch((error: RequestError) => error);
		if (wanted !== span.value) return;
		// Older numbers are better than none, so they stay.
		trouble.value = latest instanceof RequestError && !stats.value ? latest.trouble : undefined;
		if (latest instanceof RequestError || JSON.stringify(latest) === JSON.stringify(stats.value)) return;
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

	return { span, stats, trouble, load };
}
