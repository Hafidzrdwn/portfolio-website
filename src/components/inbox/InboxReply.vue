<script setup lang="ts">
defineProps<{ label: string; placeholder: string; max: number }>();
const text = defineModel<string>({ required: true });
const type = 'col-start-1 row-start-1 w-full px-3.5 py-3 text-16 leading-[1.6] font-normal whitespace-pre-wrap wrap-anywhere';
</script>

<template>
	<label class="flex flex-col gap-2 text-13 font-medium text-muted">
		<span class="flex justify-between gap-3">{{ label }}<span class="font-mono text-12 font-normal tabular-nums">{{ text.length }}/{{ max }}</span></span>
		<!-- A hidden copy of the text gives the box its height, Firefox cannot size a textarea by its content. -->
		<span class="grid rounded-xl bg-bg rim rim-border-strong">
			<span :class="[type, 'invisible min-h-32']" aria-hidden="true">{{ text }}&nbsp;</span>
			<textarea v-model="text" :maxlength="max" :placeholder="placeholder" :class="[type, 'resize-none overflow-hidden rounded-xl bg-transparent text-ink placeholder:text-muted']"></textarea>
		</span>
	</label>
</template>
