<script setup lang="ts">
defineProps<{ less: string; more: string }>();

const bars = ['h-1.5 bg-skyline-0', 'h-2.5 bg-commit-2', 'h-3.5 bg-commit-3', 'h-4.5 bg-commit-4', 'h-5.5 bg-skyline-4'];
</script>

<template>
	<p class="flex items-center gap-1.5 text-12 text-faint">
		{{ less }}
		<span v-for="bar in bars" :key="bar" :class="['w-2.5 rounded-2xs', bar]" aria-hidden="true"></span>
		{{ more }}
	</p>
</template>
