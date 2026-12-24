<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fillIn } from '../../lib/activity';
import { useCountTo } from '../../lib/count-to';
import { isDemo } from '../../lib/demo';
import { averagePerDay, busiest, dateTexts, type StatsCopy } from '../../lib/stats';
import { useVisitStats } from '../../lib/visit-stats';
import AnalyticsChart from './AnalyticsChart.vue';
import AnalyticsHours from './AnalyticsHours.vue';
import AnalyticsRank from './AnalyticsRank.vue';
import AnalyticsSpan from './AnalyticsSpan.vue';

const props = defineProps<{ copy: StatsCopy; locale: string }>();

const { span, stats, failed, load } = useVisitStats();
const { shown: shownTotal } = useCountTo(() => stats.value?.total ?? 0);
const sample = ref(false);
onMounted(() => (sample.value = isDemo()));

const dates = dateTexts(props.locale);
const number = new Intl.NumberFormat(props.locale, { maximumFractionDigits: 1 });
const countries = new Intl.DisplayNames(props.locale, { type: 'region' });
const countText = (count: number) => fillIn(count === 0 ? props.copy.count.none : count === 1 ? props.copy.count.one : props.copy.count.many, { count: number.format(count) });

const change = computed(() => {
	const { total = 0, before } = stats.value ?? {};
	if (!before) return;
	const percent = Math.round((total / before - 1) * 100);
	const direction = percent > 0 ? 'up' : percent < 0 ? 'down' : 'same';
	return fillIn(props.copy.change[direction], { percent: Math.abs(percent) });
});

const facts = computed(() => {
	const { facts: labels } = props.copy;
	const current = stats.value;
	const [weekday, hour] = current ? [busiest(current.hours, 'weekday'), busiest(current.hours, 'hour')] : [];
	const countOf = (kind: string, name: string) => (current ? number.format(current.groups[kind]?.find((entry) => entry.name === name)?.total ?? 0) : '–');
	const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
	return [
		{ label: labels.average, value: current ? number.format(averagePerDay(current, today)) : '–' },
		{ label: labels.weekday, value: weekday === undefined ? '–' : dates.weekday(weekday) },
		{ label: labels.hour, value: hour === undefined ? '–' : dates.hour(hour) },
		{ label: labels.cv, value: countOf('action', 'cv') },
		{ label: labels.project, value: countOf('action', 'project') },
		{ label: labels.lab, value: countOf('page', 'playground') },
	];
});

const kinds = ['source', 'country', 'page', 'device', 'browser', 'lang'] as const;
function nameOf(kind: (typeof kinds)[number], name: string) {
	if (name === 'other') return props.copy.others;
	return kind === 'country' ? (countries.of(name) ?? name) : ((props.copy.names[kind] as Record<string, string>)[name] ?? name);
}
</script>

<template>
	<div class="flex flex-col gap-10 lg:gap-14" :aria-busy="!stats && !failed">
		<div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
			<slot />
			<div class="flex flex-col gap-4 lg:shrink-0 lg:items-end lg:gap-1.5">
				<AnalyticsSpan v-model="span" class="sm:max-lg:self-start" :copy="copy" />
				<div class="flex flex-col gap-1 lg:items-end">
					<p class="font-display text-64 leading-none font-semibold tracking-[-1.41px] text-ink-strong tabular-nums lg:text-104 lg:tracking-[-2.46px]">{{ failed ? '–' : number.format(shownTotal) }}</p>
					<p class="text-13 text-muted lg:text-14">{{ copy.total[span] }}</p>
					<p class="min-h-lh text-13 text-muted lg:text-14">{{ change }}</p>
				</div>
			</div>
		</div>
		<p v-if="sample" class="-my-4 self-start rounded-full bg-building/15 px-3 py-1 text-12 font-semibold text-ink">{{ copy.sample }}</p>

		<div v-if="failed" role="alert" class="flex flex-col items-start gap-4 rounded-panel bg-bg-subtle p-6 rim rim-border">
			<p class="text-15 text-ink">{{ copy.error.text }}</p>
			<button type="button" class="rounded-lg bg-inverse px-4 py-2.5 text-14 font-medium text-on-inverse transition-[scale] duration-150 ease-out motion-safe:active:scale-96" @click="load">{{ copy.error.retry }}</button>
		</div>
		<template v-else>
			<AnalyticsChart v-if="stats" :series="stats.series" :span="span" :copy="copy" :dates="dates" :count-text="countText" />
			<div v-else class="h-60.5 lg:h-80.5"></div>

			<dl class="grid grid-cols-2 gap-x-4 sm:grid-cols-3 lg:grid-cols-6">
				<div v-for="{ label, value } in facts" :key="label" class="flex flex-col gap-1 border-t border-border py-4">
					<dt class="text-13 text-muted">{{ label }}</dt>
					<dd class="font-display text-20 font-semibold text-ink-strong tabular-nums lg:text-24">{{ value }}</dd>
				</div>
			</dl>

			<div class="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
				<AnalyticsRank v-for="kind in kinds" :key="kind" :title="copy.groups[kind]" :entries="stats?.groups[kind]" :name-of="(name) => nameOf(kind, name)" :empty="copy.emptyGroup" :loading="!stats" />
			</div>

			<AnalyticsHours :hours="stats?.hours ?? []" :copy="copy" :dates="dates" :count-text="countText" />
		</template>

		<p class="max-w-160 text-14 leading-[1.6] text-muted">
			{{ stats?.since ? fillIn(copy.since, { count: number.format(stats.allTime), date: dates.full(stats.since) }) : '' }} {{ copy.note }}
		</p>
	</div>
</template>
