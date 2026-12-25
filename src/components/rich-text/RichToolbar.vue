<script setup lang="ts">
import type { EditorCopy } from '@/data/inbox';
import type { Active, Tool } from '@/lib/rich-text/commands';

defineProps<{ copy: EditorCopy['tools']; label: string; active: Active; imageDisabled: boolean }>();
defineEmits<{ use: [tool: Tool | 'image'] }>();

const icons: Record<Tool | 'image', string> = {
	bold: 'M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8',
	italic: 'M19 4h-9M14 20H5M15 4 9 20',
	link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
	bullets: 'M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13',
	numbers: 'M11 5h10M11 12h10M11 19h10M4 4h1v5M4 9h2M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02',
	image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21',
};
const tools = Object.keys(icons) as (Tool | 'image')[];
</script>

<template>
	<div role="group" :aria-label="label" class="flex border-b border-border p-1">
		<!-- Pressing a button must not take the cursor out of the text, or a phone closes its keyboard. -->
		<button
			v-for="tool in tools"
			:key="tool"
			type="button"
			:aria-label="copy[tool]"
			:title="copy[tool]"
			:aria-pressed="tool === 'image' ? undefined : active[tool]"
			:disabled="tool === 'image' && imageDisabled"
			:class="['grid h-11 max-w-11 flex-1 place-items-center rounded-lg transition-[background-color,color] duration-150 ease-out disabled:opacity-40', tool !== 'image' && active[tool] ? 'bg-inverse text-on-inverse' : 'text-ink enabled:hover:bg-bg-muted']"
			@mousedown.prevent
			@click="$emit('use', tool)"
		>
			<svg class="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[tool]" /></svg>
		</button>
	</div>
</template>
