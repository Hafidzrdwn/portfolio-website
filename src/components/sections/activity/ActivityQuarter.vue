<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { fillIn, monthStarts, type ActivityCopy, type ActivityDay, type DateNames } from '@/lib/activity/activity';
import { quarterLayout } from '@/lib/activity/skyline';
import ActivityChart from './ActivityChart.vue';
import ActivityScale from './ActivityScale.vue';

const props = defineProps<{ days: ActivityDay[]; copy: ActivityCopy; names: DateNames; describe: (shown: ActivityDay[]) => string }>();

const weeks = 13;
const span = 3;
const lastStart = 12 - span;

// Opens on the three months up to the latest contribution.
const latestMonths = () => Math.max(0, (props.days.findLast(({ count }) => count)?.date.getUTCMonth() ?? 11) - span + 1);
const firstMonth = ref(latestMonths());
const shown = computed(() => {
	const lastWeek = props.days.at(-1)!.week;
	const opening = monthStarts(props.days)[firstMonth.value].week - 1;
	const firstWeek = firstMonth.value === lastStart ? lastWeek - weeks + 1 : Math.max(0, opening);
	return props.days.filter(({ week }) => week >= firstWeek && week < firstWeek + weeks);
});
// Another year keeps the same months, unless nothing happened in them.
watch(() => props.days, () => shown.value.some(({ count }) => count) || (firstMonth.value = latestMonths()), { flush: 'sync' });
const range = computed(() => fillIn(props.copy.range, { from: props.names.months[firstMonth.value], to: props.names.months[firstMonth.value + span - 1] }));
const step = (months: number) => (firstMonth.value = Math.min(lastStart, Math.max(0, firstMonth.value + months)));
const pagers = computed(() => [
	{ label: props.copy.pager.previous, months: -span, stuck: firstMonth.value === 0, icon: 'm15 18-6-6 6-6', order: '' },
	{ label: props.copy.pager.next, months: span, stuck: firstMonth.value === lastStart, icon: 'm9 18 6-6-6-6', order: 'order-last' },
]);
</script>

<template>
	<div class="flex flex-col gap-6">
		<ActivityChart name="skyline-quarter" class="rounded-panel" compact :days="shown" :layout="quarterLayout" :copy="copy" :names="names" :label="`${describe(shown)} ${range}.`">
			<ActivityScale class="absolute top-[4.78%] right-[4%]" v-bind="copy.scale" />
			<span class="pointer-events-none absolute inset-0 rounded-panel rim rim-border"></span>
		</ActivityChart>
		<div class="flex items-center justify-between">
			<button
				v-for="{ label, months, stuck, icon, order } in pagers"
				:key="label"
				type="button"
				:aria-label="label"
				:aria-disabled="stuck"
				:class="['grid size-8 cursor-pointer place-items-center rounded-md text-ink-strong rim rim-border-strong transition-[scale,opacity] duration-150 ease-out active:scale-96 aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:active:scale-100 motion-reduce:transition-none', order]"
				@click="step(months)"
			>
				<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icon" /></svg>
			</button>
			<p class="flex flex-col items-center gap-0.5" aria-live="polite">
				<span class="text-14 font-semibold text-ink-strong">{{ range }}</span>
				<span class="font-mono text-11 text-faint">{{ fillIn(copy.rangeCount, { count: span }) }}</span>
			</p>
		</div>
	</div>
</template>
