<script setup lang="ts">
import { useLab } from '../../lib/lab-session';
import LabIcon from './LabIcon.vue';

const { desk, copy } = useLab();
const { mode, setMode } = desk;
const modes = [
	{ key: 'tiled', icon: 'layout-panel-left' },
	{ key: 'free', icon: 'app-window' },
] as const;
</script>

<template>
	<div role="group" :aria-label="copy.modes.label" class="flex rounded-md bg-glass-sep p-0.5">
		<button
			v-for="{ key, icon } in modes"
			:key="key"
			type="button"
			:aria-pressed="mode === key"
			:title="copy.modes.hints[key]"
			:class="['flex items-center gap-1.5 rounded-sm px-2 py-0.75 text-12 font-medium transition-colors duration-150', mode === key ? 'bg-bg text-ink-strong shadow-[0_1px_2px_#0000001f]' : 'text-muted hover:text-ink-strong']"
			@click="setMode(key)"
		>
			<LabIcon :name="icon" class="size-3.5" />
			{{ copy.modes[key] }}
		</button>
	</div>
</template>
