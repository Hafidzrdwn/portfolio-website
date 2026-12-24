<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { dateTexts, Span, StatsCopy, VisitStats } from '@/lib/analytics/stats';

const props = defineProps<{ series: VisitStats['series']; span: Span; copy: StatsCopy; dates: ReturnType<typeof dateTexts>; countText: (count: number) => string }>();

const chart = ref<HTMLElement>();
const pointed = ref<number>();
const risen = ref(false);
const bars = computed(() => props.series.map(({ start, total }) => ({ start, total, date: props.span === 'year' ? props.dates.month(start) : props.dates.day(start) })));
const top = computed(() => Math.max(...props.series.map(({ total }) => total), 1));
const busiest = computed(() => bars.value.findIndex(({ total }) => total === top.value));
const flagged = computed(() => pointed.value ?? busiest.value);
const middle = computed(() => ((flagged.value + 0.5) / bars.value.length) * 100);

// Another period starts from the ground again. A refresh of the same period only moves the bars that changed.
watch(
	() => props.span + props.series[0]?.start,
	async () => {
		pointed.value = undefined;
		risen.value = false;
		await nextTick();
		chart.value?.getBoundingClientRect();
		risen.value = true;
	},
	{ immediate: true, flush: 'post' },
);

const waveMs = (index: number) => Math.round((index / bars.value.length) * 240);
const labelEvery = computed(() => (props.span === 'month' ? 7 : 1));
const isLabelled = (index: number) => (bars.value.length - 1 - index) % labelEvery.value === 0;
const axisLabel = (start: string) => (props.span === 'year' ? props.dates.shortMonth(start) : props.dates.shortDay(start));

function pointAt({ clientX }: PointerEvent) {
	const { left, width } = chart.value!.getBoundingClientRect();
	pointed.value = Math.min(bars.value.length - 1, Math.max(0, Math.floor(((clientX - left) / width) * bars.value.length)));
}

// A lifted finger leaves too, but its day should stay up to be read.
function leave({ pointerType }: PointerEvent) {
	if (pointerType === 'mouse') pointed.value = undefined;
}

const glide = 'duration-160 ease-out motion-reduce:transition-none';
</script>

<template>
	<figure>
		<div ref="chart" class="@container relative touch-pan-y pt-11" aria-hidden="true" @pointermove="pointAt" @pointerdown="pointAt" @pointerleave="leave">
			<div class="relative flex h-44 border-b border-border-strong lg:h-64">
				<span class="absolute inset-x-0 top-0 border-t border-dashed border-border"><span class="absolute right-0 bottom-0.5 font-mono text-11 text-faint">{{ top }}</span></span>
				<span class="absolute inset-x-0 top-1/2 border-t border-dashed border-border"></span>
				<div v-for="({ start, total }, index) in bars" :key="span + start" class="relative flex-1 px-px sm:px-0.5">
					<div class="mx-auto h-full max-w-10 overflow-hidden">
						<div
							:class="['h-full rounded-t-xs transition-[translate,background-color] duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none', index === pointed ? 'bg-ink-strong' : 'bg-skyline-4']"
							:style="{ translate: `0 ${risen ? 100 - (total / top) * 100 : 100}%`, transitionDelay: `${pointed === undefined ? waveMs(index) : 0}ms` }"
						></div>
					</div>
				</div>
			</div>
			<p v-if="!series.some(({ total }) => total)" class="absolute inset-0 grid place-items-center text-14 text-muted">{{ copy.chart.empty }}</p>
			<template v-else>
				<span :class="['absolute top-6 -ml-px w-px bg-ink-strong transition-[left,height]', glide]" :style="{ left: `${middle}%`, height: `calc((100% - 2.75rem) * ${1 - bars[flagged].total / top} + 1.25rem)` }"></span>
				<p :class="['absolute top-0 flex items-center gap-1.5 rounded-full bg-inverse px-2.5 py-1 text-12 whitespace-nowrap text-on-inverse transition-[left,translate]', glide]" :style="{ left: `${middle}%`, translate: `max(-${middle}cqw, min(-50%, ${100 - middle}cqw - 100%))` }">
					<span class="font-semibold">{{ bars[flagged].date }}</span>
					<span class="opacity-65">{{ countText(bars[flagged].total) }}</span>
				</p>
			</template>
		</div>
		<div class="flex pt-2" aria-hidden="true">
			<span v-for="({ start }, index) in bars" :key="start" :class="['flex min-w-0 flex-1 justify-center font-mono text-11 whitespace-nowrap text-faint', span === 'year' && 'max-sm:even:invisible']">
				<span v-if="isLabelled(index)" :class="[index === bars.length - 1 && span === 'month' && 'max-lg:-translate-x-1/3']">{{ axisLabel(start) }}</span>
			</span>
		</div>
		<div class="sr-only">
			<table>
				<caption>{{ copy.chart.label }}</caption>
				<thead><tr><th scope="col">{{ copy.chart.date }}</th><th scope="col">{{ copy.chart.visits }}</th></tr></thead>
				<tbody>
					<tr v-for="{ start, date, total } in bars" :key="start"><th scope="row">{{ date }}</th><td>{{ total }}</td></tr>
				</tbody>
			</table>
		</div>
	</figure>
</template>
