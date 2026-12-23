<script setup lang="ts">
import { computed } from 'vue';
import type { WindowId } from '../../lib/lab-desk';
import { useLab } from '../../lib/lab-session';

const props = defineProps<{ id: WindowId; title: string }>();

const { desk, copy } = useLab();
const state = desk.windows[props.id];
const outward = 'M7 3.4h1.6V5M8.5 3.5 6.8 5.2M5 8.6H3.4V7M3.5 8.5l1.7-1.7';
const inward = 'M6.8 3.6v1.6h1.6M6.9 5.1l1.8-1.8M5.2 8.4V6.8H3.6M5.1 6.9 3.3 8.7';
const lights = computed(() => [
	{ name: copy.window.close, color: 'bg-window-close', glyph: 'M4 4l4 4m0-4-4 4', act: () => desk.close(props.id) },
	{ name: copy.window.minimize, color: 'bg-window-min', glyph: 'M3.5 6h5', act: () => desk.minimize(props.id) },
	{ name: state.filled ? copy.window.restore : copy.window.fill, color: 'bg-window-max', glyph: state.filled ? inward : outward, act: () => (state.filled = !state.filled) },
]);
</script>

<template>
	<div class="flex cursor-default gap-1.5" @dblclick.stop>
		<button
			v-for="{ name, color, glyph, act } in lights"
			:key="color"
			type="button"
			:aria-label="`${name}, ${title}`"
			:class="['group/light relative size-4.5 rounded-full transition-[scale] duration-150 ease-out before:absolute before:-inset-x-0.75 before:-inset-y-2 active:scale-90 motion-reduce:transition-none', color]"
			@click="act"
		>
			<svg viewBox="0 0 12 12" class="size-4.5 fill-none stroke-[#0000008c] stroke-[1.3] group-hover/light:stroke-[#000000]" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path :d="glyph" />
			</svg>
			<span
				class="pointer-events-none absolute top-[calc(100%+10px)] left-0 -translate-y-0.5 rounded-md bg-inverse px-2 py-1 text-12 font-medium whitespace-nowrap text-on-inverse opacity-0 transition-[opacity,translate] duration-125 ease-out group-hover/light:translate-y-0 group-hover/light:opacity-100 group-focus-visible/light:translate-y-0 group-focus-visible/light:opacity-100 motion-reduce:translate-y-0"
				aria-hidden="true"
			>
				{{ name }}
			</span>
		</button>
	</div>
</template>
