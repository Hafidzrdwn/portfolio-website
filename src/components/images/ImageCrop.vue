<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import InboxButton from '@/components/inbox/InboxButton.vue';
import InboxChoice from '@/components/inbox/InboxChoice.vue';
import type { EditorCopy } from '@/data/editor';
import { areaOf, cut, maxZoom, paint, ratios, type Point, type Ratio, type View } from '@/lib/images/crop';

const props = defineProps<{ picture: ImageBitmap; copy: EditorCopy['crop'] }>();
const emit = defineEmits<{ close: []; done: [file: Blob | undefined] }>();

const canvasWidth = 960;
const nudge = 0.05;
const dialog = ref<HTMLDialogElement>();
const canvas = ref<HTMLCanvasElement>();
const cutting = ref(false);
const view = reactive<View>({ ratio: 'wide', zoom: 1, center: { x: props.picture.width / 2, y: props.picture.height / 2 } });
const ratioOptions = (Object.keys(ratios) as Ratio[]).map((value) => ({ value, label: props.copy.ratios[value] }));

const draw = () => paint(canvas.value!, props.picture, view);
onMounted(() => {
	dialog.value!.showModal();
	draw();
});
onBeforeUnmount(() => props.picture.close());
watch(view, () => nextTick(draw));

/** Moves the picture under the frame, by a part of the frame's width. */
function move(right: number, down: number) {
	const area = areaOf(props.picture, view);
	view.center = areaOf(props.picture, { ...view, center: { x: area.center.x - right * area.width, y: area.center.y - down * area.width } }).center;
}

const fingers = new Map<number, Point>();
const spread = () => {
	const [first, second] = [...fingers.values()];
	return Math.hypot(first.x - second.x, first.y - second.y);
};
function grab(event: PointerEvent) {
	canvas.value!.setPointerCapture(event.pointerId);
	fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
}
function drag(event: PointerEvent) {
	const last = fingers.get(event.pointerId);
	if (!last) return;
	const before = fingers.size === 2 ? spread() : 0;
	fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	const { clientWidth } = canvas.value!;
	move((event.clientX - last.x) / clientWidth / fingers.size, (event.clientY - last.y) / clientWidth / fingers.size);
	if (before) view.zoom = Math.min(maxZoom, Math.max(1, (view.zoom * spread()) / before));
}
const release = (event: PointerEvent) => fingers.delete(event.pointerId);

const arrows: Record<string, [number, number]> = { ArrowLeft: [nudge, 0], ArrowRight: [-nudge, 0], ArrowUp: [0, nudge], ArrowDown: [0, -nudge] };
function press(event: KeyboardEvent) {
	if (!arrows[event.key]) return;
	event.preventDefault();
	move(...arrows[event.key]);
}

async function finish() {
	cutting.value = true;
	emit('done', await cut(props.picture, view));
}
</script>

<template>
	<dialog ref="dialog" :aria-label="copy.title" class="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(34rem,100vw-1.5rem)] max-w-none overscroll-contain rounded-sheet bg-surface-raised text-ink rim rim-border backdrop:bg-scrim" @close="emit('close')">
		<div class="flex flex-col gap-4 p-5 sm:p-6">
			<h2 class="font-display text-20 leading-tight font-semibold text-ink-strong">{{ copy.title }}</h2>
			<canvas
				ref="canvas"
				:width="canvasWidth"
				:height="canvasWidth / ratios[view.ratio]"
				role="img"
				tabindex="0"
				:aria-label="copy.hint"
				class="mx-auto max-h-[50dvh] max-w-full cursor-grab touch-none rounded-xl bg-bg-muted active:cursor-grabbing"
				@pointerdown="grab"
				@pointermove="drag"
				@pointerup="release"
				@pointercancel="release"
				@keydown="press"
			></canvas>
			<p class="text-14 leading-normal text-muted">{{ copy.hint }}</p>
			<label class="flex items-center gap-3 text-14 font-medium text-ink">{{ copy.zoom }}<input v-model.number="view.zoom" type="range" min="1" :max="maxZoom" step="0.01" class="h-11 flex-1 accent-success" /></label>
			<InboxChoice v-model="view.ratio" name="crop-ratio" :label="copy.ratio" :options="ratioOptions" />
			<div class="flex justify-end gap-2">
				<InboxButton @click="dialog!.close()">{{ copy.cancel }}</InboxButton>
				<InboxButton look="main" :disabled="cutting" @click="finish">{{ copy.done }}</InboxButton>
			</div>
		</div>
	</dialog>
</template>
