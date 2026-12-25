<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { playground } from '@/data/playground';
import type { LabCopy } from '@/lib/lab/lab';
import type { Shelf } from '@/lib/lab/lab-shelf';
import { reducedMotion } from '@/lib/site/scroll';
import LabIcon from './LabIcon.vue';

const props = defineProps<{ shelf: Shelf; copy: LabCopy }>();
const { query, category, results } = props.shelf;

const filters = computed(() => [
	{ key: undefined, label: props.copy.finder.all, count: playground.total },
	...playground.groups,
]);

// A folder opened from its icon can have its chip outside the row.
const chips = ref<HTMLElement>();
watch(category, async () => {
	await nextTick();
	chips.value?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducedMotion() ? 'instant' : 'smooth' });
});
</script>

<template>
	<label class="flex h-11 items-center gap-2 rounded-panel bg-glass-strong pr-3 pl-3.5 rim rim-glass-line backdrop-blur-[10px] focus-within:rim-success">
		<LabIcon name="search" class="size-4 shrink-0 text-faint" />
		<!-- 16px on touch, below that iOS zooms the page in on focus. -->
		<input
			v-model="query"
			type="search"
			name="search"
			enterkeyhint="search"
			:placeholder="copy.phone.search"
			:aria-label="copy.phone.search"
			class="min-w-0 flex-1 bg-transparent text-16 text-ink outline-none placeholder:text-14 placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
			@keydown.enter="($event.target as HTMLInputElement).blur()"
		/>
		<button v-if="query" type="button" :aria-label="copy.finder.reset" class="-m-2 p-2 text-muted" @click="query = ''"><LabIcon name="x" class="size-4" /></button>
		<span class="font-mono text-12 text-faint" aria-live="polite">{{ results.length }}</span>
	</label>
	<div ref="chips" class="-mx-3.5 flex gap-1.5 overflow-x-auto px-3.5 [scrollbar-width:none]" role="group" :aria-label="copy.finder.categoriesLabel">
		<button
			v-for="{ key, label, count } in filters"
			:key="label"
			type="button"
			:aria-pressed="category === key"
			:class="[
				'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 leading-4 rim transition-colors duration-150',
				category === key ? 'bg-inverse text-on-inverse rim-inverse' : 'rim-border',
			]"
			@click="category = key"
		>
			<span :class="['text-13 font-medium', category !== key && 'text-ink']">{{ label }}</span>
			<span :class="['font-mono text-12', category !== key && 'text-faint']">{{ count }}</span>
		</button>
	</div>
</template>
