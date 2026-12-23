<script setup lang="ts">
import { playground } from '../../data/playground';
import { statusFill, type LabCopy } from '../../lib/lab';

defineProps<{ copy: LabCopy; tips: string[]; titleId?: string }>();
const statuses = Object.keys(playground.statuses) as (keyof typeof playground.statuses)[];
</script>

<template>
	<div class="flex flex-col gap-2.5">
		<h2 :id="titleId" class="font-display text-28 font-semibold tracking-[-0.4px] text-ink-strong">{{ copy.readme.title }}</h2>
		<p class="text-15 leading-[1.6] text-muted">{{ copy.readme.intro }}</p>
	</div>
	<div class="flex flex-col gap-2.5">
		<h3 class="text-15 font-semibold text-ink-strong">{{ copy.readme.statusTitle }}</h3>
		<ul class="flex flex-col gap-2 text-14 leading-[1.5] text-muted">
			<li v-for="status in statuses" :key="status" class="flex gap-2.5">
				<span :class="['mt-1.5 size-2.25 shrink-0 rounded-2xs', statusFill[status]]" aria-hidden="true"></span>
				<span><span class="font-semibold text-ink-strong">{{ copy.finder.statuses[status] }}.</span> {{ copy.readme.statuses[status] }}</span>
			</li>
		</ul>
	</div>
	<div class="flex flex-col gap-2.5">
		<h3 class="text-15 font-semibold text-ink-strong">{{ copy.finder.foldersLabel }}</h3>
		<ul class="flex flex-col gap-2 text-14 leading-[1.5] text-muted">
			<li v-for="{ key, label } in playground.folders" :key="key"><span class="font-mono text-13 font-medium text-ink-strong">{{ label }}</span> {{ copy.readme.folders[key] }}</li>
		</ul>
	</div>
	<div class="flex flex-col gap-2.5">
		<h3 class="text-15 font-semibold text-ink-strong">{{ copy.readme.tipsTitle }}</h3>
		<ul class="flex list-disc flex-col gap-2 pl-4.5 text-14 leading-[1.5] text-muted marker:text-faint">
			<li v-for="tip in tips" :key="tip">{{ tip }}</li>
		</ul>
	</div>
</template>
