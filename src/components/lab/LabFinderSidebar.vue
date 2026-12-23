<script setup lang="ts">
import { computed } from 'vue';
import { playground } from '../../data/playground';
import { statusFill } from '../../lib/lab';
import { useLab } from '../../lib/lab-session';
import LabIcon from './LabIcon.vue';

const { shelf, copy } = useLab();
const { category, status } = shelf;
const text = copy.finder;

function showAll() {
	shelf.reset();
	shelf.expanded.value = true;
}

const groups = computed(() => [
	{
		heading: text.categoriesLabel,
		items: [
			{ label: text.all, icon: 'layout-grid', square: '', count: playground.total, active: !category.value, pick: showAll },
			...playground.categories.map(({ key, label, icon, count }) => ({ label, icon, square: '', count, active: category.value === key, pick: () => (category.value = key) })),
		],
	},
	{
		heading: text.foldersLabel,
		items: playground.folders.map(({ key, label, icon, count }) => ({ label, icon, square: '', count, active: category.value === key, pick: () => (category.value = key) })),
	},
	{
		heading: text.statusLabel,
		items: (Object.keys(playground.statuses) as (keyof typeof playground.statuses)[]).map((key) => ({
			label: text.statuses[key],
			icon: '',
			square: statusFill[key],
			count: playground.statuses[key],
			active: status.value === key,
			pick: () => (status.value = status.value === key ? undefined : key),
		})),
	},
]);
</script>

<template>
	<div class="flex w-44.5 shrink-0 scroll-thin flex-col gap-1 overflow-y-auto border-r border-border bg-bg-subtle px-2.5 py-3.5">
		<template v-for="({ heading, items }, index) in groups" :key="heading">
			<p :class="['px-2 pb-1 font-mono text-11 font-medium text-faint uppercase', index > 0 && 'pt-3']">{{ heading }}</p>
			<button
				v-for="{ label, icon, square, count, active, pick } in items"
				:key="label"
				type="button"
				:aria-pressed="active"
				:class="['flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-13 transition-colors duration-150', active ? 'bg-bg-muted' : 'hover:bg-bg-muted/60']"
				@click="pick"
			>
				<LabIcon v-if="icon" :name="icon" :class="['size-3.75', active ? 'text-ink-strong' : 'text-muted']" />
				<span v-else :class="['size-2.25 rounded-2xs', square]" />
				<span :class="['flex-1', active ? 'font-semibold text-ink-strong' : 'font-medium text-ink']">{{ label }}</span>
				<span class="font-mono text-11 text-faint">{{ count }}</span>
			</button>
		</template>
	</div>
</template>
