<script setup lang="ts" generic="Value extends string">
defineProps<{ label: string; options: { value: Value; label: string }[] }>();
const picked = defineModel<Value>({ required: true });
</script>

<template>
	<span class="relative">
		<select v-model="picked" :aria-label="label" class="h-11 w-full cursor-pointer text-ellipsis appearance-none rounded-lg bg-surface-raised pr-9 pl-3.5 text-14 font-medium text-ink rim rim-border-strong hover:bg-bg-muted">
			<option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
		</select>
		<svg class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5" /></svg>
	</span>
</template>
