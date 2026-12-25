<script setup lang="ts" generic="Tool extends keyof typeof icons">
import { icons } from './tool-icons';

defineProps<{ tools: readonly Tool[]; copy: Record<Tool, string>; label: string; active: Partial<Record<Tool, boolean>>; disabled: Tool[] }>();
defineEmits<{ use: [tool: Tool] }>();
</script>

<template>
	<div role="group" :aria-label="label" class="flex flex-wrap border-b border-border p-1">
		<!-- Pressing a button must not take the cursor out of the text, or a phone closes its keyboard. -->
		<button
			v-for="tool in tools"
			:key="tool"
			type="button"
			:aria-label="copy[tool]"
			:title="copy[tool]"
			:aria-pressed="active[tool]"
			:disabled="disabled.includes(tool)"
			:class="['grid h-11 max-w-11 min-w-10 flex-1 place-items-center rounded-lg transition-[background-color,color] duration-150 ease-out disabled:opacity-40', active[tool] ? 'bg-inverse text-on-inverse' : 'text-ink enabled:hover:bg-bg-muted']"
			@mousedown.prevent
			@click="$emit('use', tool)"
		>
			<svg class="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[tool]" /></svg>
		</button>
	</div>
</template>
