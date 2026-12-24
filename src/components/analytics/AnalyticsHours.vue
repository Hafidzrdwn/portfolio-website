<script setup lang="ts">
import { computed, ref } from 'vue';
import { fillIn } from '@/lib/activity/activity';
import { busiest, type dateTexts, type StatsCopy, type VisitStats } from '@/lib/analytics/stats';

const props = defineProps<{ hours: VisitStats['hours']; copy: StatsCopy; dates: ReturnType<typeof dateTexts>; countText: (count: number) => string }>();

const shades = ['bg-commit-0', 'bg-commit-1', 'bg-commit-2', 'bg-commit-3', 'bg-commit-4'];
const grid = ref<HTMLElement>();
const pointed = ref<number>();

const totals = computed(() => {
	const slots = Array<number>(7 * 24).fill(0);
	for (const [weekday, hour, total] of props.hours) slots[weekday * 24 + hour] = total;
	return slots;
});
const most = computed(() => Math.max(...totals.value));
const shadeOf = (total: number) => shades[total && Math.ceil((total / most.value) * (shades.length - 1))];

const describe = (slot: number) =>
	`${fillIn(props.copy.hours.slot, { weekday: props.dates.weekday(Math.floor(slot / 24)), from: props.dates.hour(slot % 24), to: props.dates.hour((slot % 24) + 1) })}, ${props.countText(totals.value[slot])}`;
const peak = computed(() => (most.value ? describe(totals.value.indexOf(most.value)) : props.copy.emptyGroup));
const label = computed(() => {
	const weekday = busiest(props.hours, 'weekday');
	return weekday === undefined ? props.copy.emptyGroup : `${props.copy.hours.title}. ${peak.value}.`;
});

function pointAt({ clientX, clientY }: PointerEvent) {
	const { left, top, width, height } = grid.value!.getBoundingClientRect();
	const [column, row] = [Math.floor(((clientX - left) / width) * 24), Math.floor(((clientY - top) / height) * 7)];
	pointed.value = column >= 0 && column < 24 && row >= 0 && row < 7 ? row * 24 + column : undefined;
}

function leave({ pointerType }: PointerEvent) {
	if (pointerType === 'mouse') pointed.value = undefined;
}
</script>

<template>
	<section class="flex flex-col gap-4">
		<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
			<h2 class="text-14 font-semibold text-ink-strong">{{ copy.hours.title }} <span class="font-normal text-muted max-xs:block">{{ copy.hours.zone }}</span></h2>
			<p class="text-14 text-muted tabular-nums" aria-hidden="true">{{ pointed === undefined ? peak : describe(pointed) }}</p>
		</div>
		<div role="img" :aria-label="label" class="grid grid-cols-[auto_1fr] gap-x-2 gap-y-2 lg:gap-x-3">
			<div class="grid grid-rows-7 font-mono text-11 text-faint">
				<span v-for="weekday in 7" :key="weekday" class="flex items-center">{{ dates.weekday(weekday - 1).slice(0, 3) }}</span>
			</div>
			<div ref="grid" class="grid touch-pan-y grid-cols-24" @pointermove="pointAt" @pointerdown="pointAt" @pointerleave="leave">
				<span v-for="(total, slot) in totals" :key="slot" class="h-6 p-px lg:h-7 lg:p-0.5">
					<span :class="['block size-full rounded-2xs outline-ink-strong lg:rounded-xs', shadeOf(total), slot === pointed && 'outline-2']"></span>
				</span>
			</div>
			<div class="col-start-2 grid grid-cols-4 font-mono text-11 text-faint">
				<span v-for="quarter in 4" :key="quarter">{{ dates.hour((quarter - 1) * 6) }}</span>
			</div>
		</div>
		<p class="flex items-center gap-1.5 self-end text-12 text-muted" aria-hidden="true">
			{{ copy.hours.less }}
			<span v-for="shade in shades" :key="shade" :class="['size-3 rounded-2xs', shade]"></span>
			{{ copy.hours.more }}
		</p>
	</section>
</template>
