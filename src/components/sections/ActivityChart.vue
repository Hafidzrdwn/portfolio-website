<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { busiestDay, countText, longDate, longestStreak, monthStarts, streakText, type ActivityCopy, type ActivityDay, type DateNames } from '../../lib/activity';
import { dayAt, flagPoint, monthLabelX, streakBracket, weekdayLabel, type SkylineLayout } from '../../lib/skyline';
import { useSkylineSwap } from '../../lib/skyline-swap';
import ActivityBlocks from './ActivityBlocks.vue';
import ActivityFlag from './ActivityFlag.vue';

const props = defineProps<{ name: string; days: ActivityDay[]; layout: SkylineLayout; copy: ActivityCopy; names: DateNames; label: string; compact?: boolean }>();

const chart = ref<HTMLElement>();
const pointed = ref<ActivityDay>();
const { shown, standing } = useSkylineSwap(() => props.days, () => chart.value);
watch(shown, () => (pointed.value = undefined));

const { stage, streak: streakSpot, bracketTop, months } = props.layout;
const percentX = (x: number) => `${(x / stage.width) * 100}%`;
const percentY = (y: number) => `${(y / stage.height) * 100}%`;

const view = computed(() => ({ origin: props.layout.origin, firstWeek: shown.value[0].week }));
const peak = computed(() => busiestDay(shown.value));
const flagged = computed(() => pointed.value ?? peak.value);
const point = computed(() => flagPoint(view.value, flagged.value));
const streak = computed(() => {
	const best = longestStreak(shown.value);
	return best && { ...streakText(props.copy, props.names, best), ...streakBracket(view.value, best.from, best.to) };
});
// Both labels are about this wide on the smallest desktop, in stage units.
const labelWidth = 250;
const flagRaised = computed(() => !props.compact && !!streak.value && point.value.x > streak.value.right - labelWidth - 60 && point.value.x < streak.value.right + 80);
// The phone's streak label stays in its corner, so only a streak underneath gets a line up to it.
const streakLinked = computed(() => !props.compact || (streak.value?.mid ?? 0) < 150);

function pointAt({ clientX, clientY }: PointerEvent) {
	const box = chart.value!.getBoundingClientRect();
	pointed.value = dayAt(view.value, shown.value, { x: ((clientX - box.left) / box.width) * stage.width, y: ((clientY - box.top) / box.height) * stage.height });
}

// A lifted finger leaves too, but its day should stay up to be read.
function leave({ pointerType }: PointerEvent) {
	if (pointerType === 'mouse') pointed.value = undefined;
}

const marks = 'transition-opacity duration-200 motion-reduce:transition-none';
</script>

<template>
	<div
		ref="chart"
		role="img"
		:aria-label="label"
		:data-reveal="name"
		data-reveal-ms="1000"
		:class="['chart @container relative overflow-hidden bg-bg', { sunk: !standing }]"
		:style="{ aspectRatio: `${stage.width} / ${stage.height}` }"
		@pointermove="pointAt"
		@pointerdown="pointAt"
		@pointerleave="leave"
	>
		<div class="absolute inset-0 fine-grid"></div>
		<svg :viewBox="`0 0 ${stage.width} ${stage.height}`" class="absolute inset-0 size-full">
			<ActivityBlocks :id="name" :days="shown" :view="view" />
			<g v-if="streak" :class="['marks', marks]">
				<path :d="`M${streak.left} ${bracketTop + 8} v-8 H${streak.right} v8`" fill="none" stroke-width="1.5" class="stroke-success" />
				<rect v-if="streakLinked" :x="streak.mid" :y="streakSpot.lineTop" width="1" :height="bracketTop - streakSpot.lineTop" class="fill-success" />
			</g>
		</svg>
		<template v-if="!compact">
			<span v-for="row in [0, 2, 4]" :key="row" class="absolute font-mono text-11 text-faint" :style="{ left: percentX(weekdayLabel(view, row).x), top: percentY(weekdayLabel(view, row).y) }">{{ names.weekdaysShort[row] }}</span>
		</template>
		<span v-for="day in monthStarts(shown)" :key="day.date.getTime()" class="absolute font-mono text-11 text-faint" :style="{ left: percentX(monthLabelX(layout, view.firstWeek, day)), top: percentY(months.y) }">
			{{ names.monthsShort[day.date.getUTCMonth()] }}
		</span>
		<div :class="['marks pointer-events-none absolute inset-0', marks]">
			<p
				v-if="streak"
				:class="['absolute z-1 flex items-center rounded-full bg-bg bg-linear-to-r from-success-soft to-success-soft py-1 text-12 whitespace-nowrap text-success-text', compact ? 'gap-1 px-2' : 'gap-1.5 px-2.5']"
				:style="compact ? { left: percentX(14), top: percentY(streakSpot.top) } : { left: percentX(streak.right - 6), top: percentY(streakSpot.top), translate: `max(${(-100 * (streak.right - 6)) / stage.width}cqw, -100%)` }"
			>
				<svg :class="compact ? 'size-3 @max-[300px]:hidden' : 'size-3.25'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />
				</svg>
				<span class="font-semibold">{{ streak.title }}</span>
				<span v-if="!compact" class="opacity-75">{{ streak.range }}</span>
			</p>
			<ActivityFlag v-if="flagged.count || pointed" :layout="layout" :point="point" :overhang="compact ? 0.9 : 0.3" :raised="flagRaised" :class="compact ? '[&>p]:gap-1 [&>p]:px-2' : '[&>p]:gap-1.5 [&>p]:px-2.5'">
				<span class="font-semibold">{{ longDate(copy, names, flagged) }}</span>
				<span class="opacity-65">{{ compact ? flagged.count : countText(copy, flagged.count) }}</span>
			</ActivityFlag>
		</div>
		<slot />
	</div>
</template>

<style scoped>
.marks {
	transition-delay: 480ms;
}

.sunk .marks,
[data-reveal-state='pending'] .marks {
	opacity: 0;
	transition-delay: 0ms;
}
</style>
