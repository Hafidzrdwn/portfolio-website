<script setup lang="ts">
import { computed } from 'vue';
import { hold } from '../../lib/lab-hold';
import { useLab } from '../../lib/lab-session';
import { frame, gap, gutterStyle, openTiles, type Split } from '../../lib/lab-tiles';
import { clamp, smallest } from '../../lib/lab-window-rect';

const { desk, copy } = useLab();
const { split } = desk;
const open = computed(() => openTiles(desk.windows));
const keyStep = 24;

const gutters = computed(() => [
	{ axis: 'column' as const, part: 'column' as const, shown: open.value.app && (open.value.finder || open.value.terminal), label: copy.window.columns, look: 'cursor-col-resize', bar: 'h-10 w-1' },
	{ axis: 'row' as const, part: 'terminal' as const, shown: open.value.finder && open.value.terminal, label: copy.window.rows, look: 'cursor-row-resize', bar: 'h-1 w-10' },
]);

function resize(part: keyof Split, size: number, inside: Element) {
	const height = Math.min(frame.tallest, inside.closest('main')!.clientHeight - frame.aroundHeight);
	if (part === 'column') split.column = clamp(size, smallest.finder.width, frame.width - gap.column - smallest.app.width);
	// The terminal never takes more than the 60% that lab-tiles gives it.
	else split.terminal = clamp(size, smallest.terminal.height, Math.min(height * 0.6, height - gap.row - smallest.finder.height));
}

function grab(event: PointerEvent, part: keyof Split) {
	const from = split[part];
	const grip = event.currentTarget as Element;
	hold(
		event,
		(x, y) => {
			desk.sliding.value = true;
			resize(part, part === 'column' ? from + x : from - y, grip);
		},
		() => (desk.sliding.value = false),
	);
}

function onKey(event: KeyboardEvent, part: keyof Split) {
	const by = { column: { ArrowLeft: -1, ArrowRight: 1 }, terminal: { ArrowUp: 1, ArrowDown: -1 } }[part][event.key as never];
	if (!by) return;
	event.preventDefault();
	resize(part, split[part] + by * keyStep, event.currentTarget as Element);
}
</script>

<template>
	<template v-if="desk.mode.value === 'tiled'">
		<div
			v-for="{ axis, part, label, look, bar } in gutters.filter(({ shown }) => shown)"
			:key="axis"
			role="separator"
			tabindex="0"
			:aria-orientation="axis === 'column' ? 'vertical' : 'horizontal'"
			:aria-label="label"
			:aria-valuenow="Math.round(split[part])"
			:data-gutter="axis"
			:class="['group/gutter absolute grid touch-none place-items-center outline-none', look]"
			:style="gutterStyle(axis, open, split)"
			@pointerdown="grab($event, part)"
			@keydown="onKey($event, part)"
		>
			<span :class="['rounded-full bg-ink-strong/25 transition-[background-color,scale] duration-150 ease-out group-hover/gutter:scale-125 group-hover/gutter:bg-success-strong group-focus-visible/gutter:bg-ink-strong group-active/gutter:bg-success-strong', bar]"></span>
		</div>
	</template>
</template>
