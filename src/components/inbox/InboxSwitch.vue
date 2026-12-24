<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean }>();
const on = defineModel<boolean>({ required: true });
</script>

<template>
	<label class="flex min-h-11 items-center justify-between gap-4 text-15 font-medium text-ink has-disabled:text-muted">
		{{ label }}
		<input v-model="on" type="checkbox" role="switch" :disabled="disabled" class="peer sr-only" />
		<span class="relative h-6.5 w-11 shrink-0 rounded-full bg-border-strong transition-colors duration-150 ease-out peer-checked:bg-success peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink-strong peer-disabled:opacity-50 after:absolute after:top-0.75 after:left-0.75 after:size-5 after:rounded-full after:bg-paper after:transition-[translate] after:duration-150 after:ease-out peer-checked:after:translate-x-4.5 motion-reduce:after:transition-none" aria-hidden="true"></span>
	</label>
</template>
