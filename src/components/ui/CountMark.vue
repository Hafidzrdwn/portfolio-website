<script setup lang="ts">
defineProps<{ icon: 'eye' | 'heart'; count: number; label: string; locale: string }>();
const paths = {
	eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12M12 9.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5',
	heart: 'M12 20.5 4 12.6a5 5 0 0 1 7.1-7.1l.9.9.9-.9a5 5 0 0 1 7.1 7.1z',
};
</script>

<template>
	<span class="inline-flex items-center gap-1 tabular-nums" :title="label">
		<svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="paths[icon]" /></svg>
		<span class="sr-only">{{ label }}:</span>{{ count.toLocaleString(locale) }}
	</span>
</template>
