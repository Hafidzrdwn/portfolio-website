<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import type { WindowId } from '../../lib/lab-desk';
import { useLab } from '../../lib/lab-session';
import { canvasScale, moveWindow } from '../../lib/lab-window-motion';

const props = defineProps<{ id: WindowId; title: string; meta: string; place: string; dark?: boolean; floating?: boolean }>();

const { desk, copy } = useLab();
const state = desk.windows[props.id];
const root = ref<HTMLElement>();
// A wide shadow makes Firefox drop frames, so a window in the hand carries a tight one.
const dragging = ref(false);
const open = computed(() => state.shown === 'open');
const lights = computed(() => [
	{ name: copy.window.close, color: 'bg-window-close', glyph: 'M3.5 3.5l5 5m0-5l-5 5', act: () => desk.close(props.id) },
	{ name: copy.window.minimize, color: 'bg-window-min', glyph: 'M3 6h6', act: () => desk.minimize(props.id) },
	{ name: state.filled ? copy.window.restore : copy.window.fill, color: 'bg-window-max', glyph: 'M6 3v6M3 6h6', act: () => (state.filled = !state.filled) },
]);

// Room that keeps the title bar in reach: the menu bar above, the dock below, and a grip at either side.
const menuBar = 38;
const dockRoom = 150;
const grip = 160;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function grab(event: PointerEvent) {
	if (event.button !== 0 || !event.isPrimary || state.filled || (event.target as Element).closest('button')) return;
	const bar = event.currentTarget as HTMLElement;
	const { offsetLeft, offsetTop, offsetWidth, offsetParent } = root.value!;
	const { clientWidth, clientHeight } = offsetParent!;
	const scale = canvasScale(bar);
	const from = { x: state.x - event.clientX / scale, y: state.y - event.clientY / scale };
	bar.setPointerCapture(event.pointerId);
	bar.onpointermove = (move) => {
		dragging.value = true;
		state.x = clamp(from.x + move.clientX / scale, grip - offsetLeft - offsetWidth, clientWidth - grip - offsetLeft);
		state.y = clamp(from.y + move.clientY / scale, menuBar - offsetTop, clientHeight - dockRoom - offsetTop);
	};
	bar.onlostpointercapture = () => {
		bar.onpointermove = null;
		dragging.value = false;
	};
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
			ref="root"
			:aria-label="title"
			:data-theme="dark ? 'dark' : undefined"
			:data-lab-floating="floating && open ? '' : undefined"
			:class="[
				'absolute flex flex-col overflow-hidden rounded-panel outline -outline-offset-1',
				dark ? 'bg-surface-night outline-night-line' : 'bg-bg outline-border-strong',
				dragging ? 'shadow-[0_6px_12px_#00000033]!' : 'transition-[top,left,width,height,translate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
				place,
				state.filled && 'top-13.5! left-4! h-[calc(100%-176px)]! w-[calc(100%-32px)]!',
			]"
			:style="{ zIndex: desk.order.value.indexOf(id), translate: state.filled ? undefined : `${state.x}px ${state.y}px` }"
			@pointerdown.capture="desk.raise(id)"
			@focusin="desk.raise(id)"
		>
			<div
				:class="[
					'flex shrink-0 touch-none items-center border-b px-3.5 select-none',
					dark ? 'h-8.5 border-night-line bg-night-raised' : 'h-10 border-border bg-bg-subtle',
				]"
				@pointerdown="grab"
				@dblclick="state.filled = !state.filled"
			>
				<div class="group/lights flex gap-1.5" @dblclick.stop>
					<button
						v-for="{ name, color, glyph, act } in lights"
						:key="color"
						type="button"
						:aria-label="`${name}, ${title}`"
						:title="name"
						:class="['relative size-3 rounded-full before:absolute before:-inset-x-0.75 before:-inset-y-3', color]"
						@click="act"
					>
						<svg viewBox="0 0 12 12" class="size-3 stroke-black/60 stroke-[1.4] opacity-0 group-focus-within/lights:opacity-100 group-hover/lights:opacity-100" stroke-linecap="round" aria-hidden="true">
							<path :d="glyph" />
						</svg>
					</button>
				</div>
				<p :class="['flex-1 text-center font-mono text-12 font-medium', dark ? 'text-night-muted' : 'text-muted']">{{ title }}</p>
				<p :class="['font-mono text-11', dark ? 'text-night-faint' : 'text-faint']">{{ meta }}</p>
			</div>
			<slot />
		</section>
	</Transition>
</template>
