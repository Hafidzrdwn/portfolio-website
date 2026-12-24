<script setup lang="ts">
import { computed } from 'vue';
import { topEntries, type Entry } from '@/lib/analytics/stats';

const props = defineProps<{ title: string; entries?: Entry[]; nameOf: (name: string) => string; empty: string; loading: boolean }>();

const most = 5;
const rows = computed(() => {
	const entries = topEntries(props.entries ?? [], most);
	const sum = entries.reduce((all, { total }) => all + total, 0);
	const largest = Math.max(...entries.map(({ total }) => total));
	return entries.map(({ name, total }) => ({ name, total, percent: Math.round((total / sum) * 100), width: (total / largest) * 100 }));
});
</script>

<template>
	<section class="flex flex-col gap-3">
		<h2 class="text-14 font-semibold text-ink-strong">{{ title }}</h2>
		<ul v-if="rows.length" class="flex flex-col gap-1">
			<li v-for="{ name, total, percent, width } in rows" :key="name" class="relative flex h-9 items-center gap-3 overflow-hidden rounded-sm px-2.5 text-14">
				<span class="absolute inset-0 rounded-sm bg-success-soft transition-[translate] duration-500 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none starting:-translate-x-full" :style="{ translate: `${width - 100}% 0` }" aria-hidden="true"></span>
				<span class="relative min-w-0 flex-1 truncate text-ink">{{ nameOf(name) }}</span>
				<span class="relative font-semibold text-ink-strong tabular-nums">{{ total }}</span>
				<span class="relative w-9 text-right font-mono text-12 text-muted tabular-nums">{{ percent }}%</span>
			</li>
		</ul>
		<p v-else-if="!loading" class="text-14 text-muted">{{ empty }}</p>
		<div v-else class="flex flex-col gap-1" aria-hidden="true">
			<span v-for="row in 3" :key="row" class="h-9 rounded-sm bg-bg-muted motion-safe:animate-pulse"></span>
		</div>
	</section>
</template>
