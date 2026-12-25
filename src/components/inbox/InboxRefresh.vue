<script setup lang="ts">
defineProps<{ label: string; loading: boolean }>();
</script>

<template>
	<button type="button" :aria-label="label" :title="label" :disabled="loading" class="grid size-11 place-items-center rounded-lg text-ink transition-[background-color,scale] duration-150 ease-out rim rim-border-strong hover:bg-bg-muted motion-safe:enabled:active:scale-96">
		<svg :class="['size-4.5', loading && 'motion-safe:animate-spin motion-reduce:opacity-50']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8M21 3v5h-5" /></svg>
	</button>
</template>
