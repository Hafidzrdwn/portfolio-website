<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Activity } from '@/data/activity';
import { busiestBy, busiestDay, countText, daysOf, fillIn, longDate, longestStreak, streakText, toDays, totalOf, type ActivityCopy, type ActivityDay, type DateNames } from '@/lib/activity/activity';
import { useCountTo } from '@/lib/ui/count-to';
import { useLiveActivity } from '@/lib/activity/live-activity';
import { yearLayout } from '@/lib/activity/skyline';
import ActivityChart from './ActivityChart.vue';
import ActivityQuarter from './ActivityQuarter.vue';
import ActivityScale from './ActivityScale.vue';
import ActivityYears from './ActivityYears.vue';

const props = defineProps<{ saved: Activity; copy: ActivityCopy; names: DateNames }>();

const activity = useLiveActivity(props.saved);
const years = computed(() => activity.value.years);
const totals = computed(() => years.value.map((activityYear) => ({ year: activityYear.year, total: totalOf(daysOf(activityYear)) })));
const picked = ref(years.value[0].year);
const current = computed(() => years.value.find(({ year }) => year === picked.value) ?? years.value[0]);
const days = computed(() => toDays(current.value));
const yearDays = computed(() => daysOf(current.value));
const total = computed(() => totalOf(yearDays.value));
const { shown: shownTotal, countUp } = useCountTo(() => total.value);

const facts = computed(() => {
	const { facts: labels } = props.copy;
	return [
		{ label: labels.weekday, value: props.names.weekdays[busiestBy(yearDays.value, (day) => day.weekday)] },
		{ label: labels.month, value: props.names.months[busiestBy(yearDays.value, (day) => day.date.getUTCMonth())] },
		{ label: labels.language, value: activity.value.topLanguage },
		{ label: labels.repos, value: String(activity.value.publicRepos) },
	];
});

function describe(shown: ActivityDay[]) {
	const summary = fillIn(props.copy.chartLabel, { year: current.value.year, total: total.value });
	const best = longestStreak(shown);
	if (!best) return summary;
	const streak = streakText(props.copy, props.names, best);
	const peak = busiestDay(shown);
	return `${summary} ${streak.title}, ${streak.range}. ${longDate(props.copy, props.names, peak)}, ${countText(props.copy, peak.count)}.`;
}
</script>

<template>
	<div class="flex flex-col gap-6 max-lg:max-w-xl lg:flex-row lg:items-end lg:justify-between lg:gap-10">
		<slot />
		<div class="flex items-end justify-between max-sm:flex-col max-sm:items-stretch max-sm:gap-4 lg:shrink-0 lg:flex-col lg:gap-1.5">
			<ActivityYears v-model="picked" class="max-lg:order-last max-sm:w-full" :years="totals" :copy="copy" />
			<div class="flex flex-col gap-0.5 lg:contents">
				<p
					data-reveal="activity-total"
					data-reveal-ms="200"
					class="font-display text-64 leading-none font-semibold tracking-[-1.41px] text-ink-strong tabular-nums data-[reveal-state=in]:transition-opacity data-[reveal-state=in]:duration-200 data-[reveal-state=pending]:opacity-0 lg:text-104 lg:tracking-[-2.46px]"
					@reveal="countUp"
				>
					{{ shownTotal }}
				</p>
				<p class="text-13 text-muted lg:text-14">{{ fillIn(copy.totalLabel, { year: current.year }) }}</p>
			</div>
		</div>
	</div>
	<ActivityChart name="skyline-year" class="rounded-2xl max-lg:hidden" :days="days" :layout="yearLayout" :copy="copy" :names="names" :label="describe(days)" />
	<ActivityQuarter class="max-lg:max-w-xl lg:hidden" :days="days" :copy="copy" :names="names" :describe="describe" />
	<div class="max-lg:max-w-xl lg:flex lg:items-center lg:justify-between lg:gap-6 lg:pt-6">
		<dl class="grid grid-cols-2 gap-x-4 lg:flex lg:items-center">
			<div
				v-for="{ label, value } in facts"
				:key="label"
				class="flex flex-col gap-0.5 border-t border-border py-3.5 even:-ml-4 even:pl-4 lg:flex-row lg:items-center lg:gap-2.5 lg:border-0 lg:px-6 lg:py-0 lg:even:ml-0 lg:even:pl-6 lg:first:pl-0 lg:border-border-strong lg:not-first:border-l"
			>
				<dt class="text-12 text-muted lg:text-14">{{ label }}</dt>
				<dd class="text-15 font-semibold text-ink-strong lg:text-14">{{ value }}</dd>
			</div>
		</dl>
		<ActivityScale class="max-lg:hidden" v-bind="copy.scale" />
	</div>
</template>
