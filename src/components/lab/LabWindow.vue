<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import type { WindowId } from '@/lib/lab/lab-desk';
import { hold } from '@/lib/lab/lab-hold';
import { useLab } from '@/lib/lab/lab-session';
import { allTiles, isTile, openTiles, sharedSides, tileStyle } from '@/lib/lab/lab-tiles';
import { moveWindow } from '@/lib/lab/lab-window-motion';
import { filledStyle, movedBy, pulledBy, rectStyle, smallest, windowKey, type Edge, type Rect } from '@/lib/lab/lab-window-rect';
import LabWindowEdges from './LabWindowEdges.vue';
import LabWindowLights from './LabWindowLights.vue';

// A floating window lies over the desk and brings its own place in `frame`, the others get theirs from the tiles.
const props = defineProps<{ id: WindowId; title: string; meta: string; frame: string; dark?: boolean; floating?: boolean }>();

const { desk } = useLab();
const state = desk.windows[props.id];
const root = ref<HTMLElement>();
// A wide shadow makes Firefox drop frames, so a window in the hand carries a tight one.
const held = ref(false);
const open = computed(() => state.shown === 'open');
const tiled = computed(() => isTile(props.id) && desk.mode.value === 'tiled');
const place = computed(() => {
	if (state.filled) return filledStyle;
	if (state.rect && !tiled.value) return rectStyle(state.rect);
	return isTile(props.id) ? tileStyle(props.id, tiled.value ? openTiles(desk.windows) : allTiles, desk.split) : undefined;
});
const stuckSides = computed(() => (tiled.value && isTile(props.id) ? sharedSides(props.id, openTiles(desk.windows)) : []));

function grab(event: PointerEvent, edge?: Edge) {
	if (state.filled || (event.target as Element).closest('button')) return;
	const { clientWidth: width, clientHeight: height } = root.value!.offsetParent!;
	let from: Rect | undefined;
	hold(
		event,
		(x, y) => {
			from ??= { ...desk.lift(props.id) };
			held.value = true;
			state.rect = edge ? pulledBy(from, edge, x, y, { width, height }, smallest[props.id]) : movedBy(from, x, y, { width, height });
		},
		() => (held.value = false),
	);
}

// The dock grows an icon for a minimized project, so the way out waits until it is there.
async function leave(element: Element, done: () => void) {
	await nextTick();
	moveWindow(element as HTMLElement, props.id, state.via, false, done);
}
</script>

<template>
	<Transition :css="false" @enter="(element, done) => moveWindow(element as HTMLElement, id, state.via, true, done)" @leave="leave">
		<section
			v-show="open"
			:id="windowKey(id)"
			ref="root"
			:aria-label="title"
			:data-theme="dark ? 'dark' : undefined"
			:data-lab-floating="floating && open ? '' : undefined"
			:class="[
				'absolute flex flex-col rounded-panel',
				held ? 'shadow-[0_6px_12px_#00000033]!' : !desk.sliding.value && 'transition-[top,left,width,height] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
				frame,
			]"
			:style="{ zIndex: desk.order.value.indexOf(id) + 1, ...place }"
			@pointerdown.capture="desk.raise(id)"
			@focusin="desk.raise(id)"
		>
			<div :class="['flex min-h-0 grow flex-col overflow-hidden rounded-[inherit] outline -outline-offset-1', dark ? 'bg-surface-night outline-night-line' : 'bg-bg outline-border-strong']">
				<div
					:class="[
						'relative z-10 flex shrink-0 touch-none items-center border-b px-3 select-none',
						dark ? 'h-9 border-night-line bg-night-raised' : 'h-10 border-border bg-bg-subtle',
						!state.filled && (held ? 'cursor-grabbing' : 'cursor-grab'),
					]"
					@pointerdown="grab($event)"
					@dblclick="state.filled = !state.filled"
				>
					<LabWindowLights :id="id" :title="title" />
					<p :class="['min-w-0 flex-1 truncate px-3 text-center font-mono text-12 font-medium', dark ? 'text-night-muted' : 'text-muted']">{{ title }}</p>
					<p :class="['font-mono text-11 whitespace-nowrap', dark ? 'text-night-faint' : 'text-muted']">{{ meta }}</p>
				</div>
				<slot />
			</div>
			<LabWindowEdges v-if="!state.filled" :stuck="stuckSides" @grab="grab" />
		</section>
	</Transition>
</template>
