<script setup lang="ts">
import { fill, type LabCopy } from '@/lib/lab/lab';
import type { Shelf } from '@/lib/lab/lab-shelf';

defineProps<{ shelf: Shelf; text: LabCopy['finder'] }>();
</script>

<template>
	<div class="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
		<p class="max-w-full text-14 wrap-break-word text-muted">{{ shelf.search.value ? fill(text.empty, { query: shelf.search.value }) : text.emptyFilter }}</p>
		<button type="button" class="rounded-full bg-ink-strong px-3.5 py-2 text-13 leading-4 font-semibold text-bg" @click="shelf.reset()">{{ text.reset }}</button>
	</div>
</template>
