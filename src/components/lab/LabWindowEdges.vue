<script setup lang="ts">
import { computed } from 'vue';
import type { Edge } from '../../lib/lab-window-rect';

const props = defineProps<{ stuck: Edge[] }>();
defineEmits<{ grab: [event: PointerEvent, edge: Edge] }>();

const grips: Record<Edge, string> = {
	n: 'inset-x-3 -top-1 h-2 cursor-ns-resize',
	s: 'inset-x-3 -bottom-1 h-2 cursor-ns-resize',
	e: 'inset-y-3 -right-1 w-2 cursor-ew-resize',
	w: 'inset-y-3 -left-1 w-2 cursor-ew-resize',
	ne: '-top-1 -right-1 size-4 cursor-nesw-resize',
	sw: '-bottom-1 -left-1 size-4 cursor-nesw-resize',
	nw: '-top-1 -left-1 size-4 cursor-nwse-resize',
	se: '-right-1 -bottom-1 size-4 cursor-nwse-resize',
};
const edges = computed(() => (Object.keys(grips) as Edge[]).filter((edge) => !props.stuck.some((side) => edge.includes(side))));
</script>

<template>
	<span v-for="edge in edges" :key="edge" :data-edge="edge" :class="['absolute z-10 touch-none', grips[edge]]" aria-hidden="true" @pointerdown="$emit('grab', $event, edge)"></span>
</template>
