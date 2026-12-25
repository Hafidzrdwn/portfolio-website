<script setup lang="ts" generic="Value extends string">
defineProps<{ label: string; name: string; options: { value: Value; label: string }[] }>();
const picked = defineModel<Value>({ required: true });
</script>

<template>
	<fieldset class="flex flex-wrap gap-1.5">
		<legend class="sr-only">{{ label }}</legend>
		<label
			v-for="option in options"
			:key="option.value"
			class="cursor-pointer rounded-full px-3 py-2 text-13 font-medium text-muted tabular-nums transition-[background-color,color] duration-150 ease-out rim rim-border-strong has-checked:bg-inverse has-checked:text-on-inverse has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink-strong"
		>
			<input v-model="picked" type="radio" :name="name" :value="option.value" class="sr-only" />
			{{ option.label }}
		</label>
	</fieldset>
</template>
