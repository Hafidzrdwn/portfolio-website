<script setup lang="ts">
import { playground, type PlaygroundStatus } from '../../data/playground';
import { statusFill, tileTone, type LabApp, type LabCopy } from '../../lib/lab';
import LabIcon from './LabIcon.vue';

defineProps<{ recent: LabApp; copy: LabCopy }>();
const emit = defineEmits<{ open: [from: Element] }>();
const statuses = Object.keys(playground.statuses) as PlaygroundStatus[];
</script>

<template>
	<section :aria-label="copy.terminal.title" class="flex flex-col gap-2 rounded-panel bg-surface-night px-4 py-3.5 font-mono text-12 leading-4 rim rim-night-edge">
		<p class="whitespace-pre"><span class="font-medium text-term-live">~/playground </span><span class="text-night-ink">% ls --status</span></p>
		<ul class="flex flex-wrap gap-x-5.5 gap-y-1 text-night-muted">
			<li v-for="status in statuses" :key="status" class="flex items-center gap-2">
				<span :class="['size-2 rounded-2xs', statusFill[status]]" aria-hidden="true" />
				{{ playground.statuses[status] }} {{ copy.finder.statuses[status].toLowerCase() }}
			</li>
		</ul>
		<p class="text-night-faint">{{ copy.phone.hint }}</p>
	</section>

	<section aria-labelledby="lab-recent" class="flex flex-col gap-2.5 rounded-panel bg-glass-strong px-3.5 pt-3 pb-3.5 rim rim-glass-line backdrop-blur-[10px]">
		<h2 id="lab-recent" class="font-mono text-11 leading-[15px] font-medium text-faint uppercase">{{ copy.phone.recent }}</h2>
		<div class="flex items-center gap-3">
			<span :class="['grid size-11 shrink-0 place-items-center rounded-xl', tileTone[recent.tile]]" aria-hidden="true">
				<LabIcon :name="recent.icon" class="size-5" />
			</span>
			<div class="flex min-w-0 flex-1 flex-col gap-0.5">
				<p class="font-mono text-14 leading-[18px] font-semibold text-ink-strong">{{ recent.slug }}</p>
				<p class="text-13 leading-4 text-muted">{{ recent.summary }}</p>
			</div>
			<button type="button" aria-haspopup="dialog" class="rounded-full bg-ink-strong px-3.5 py-2 text-13 leading-4 font-semibold text-bg" @click="emit('open', $event.currentTarget as Element)">
				{{ copy.phone.open }}
			</button>
		</div>
	</section>
</template>
