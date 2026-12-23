<script setup lang="ts">
import { computed } from 'vue';
import type { SkylineLayout } from '../../lib/skyline';

const props = defineProps<{
	layout: SkylineLayout;
	point: { x: number; y: number };
	// How much of the label hangs left of the pole, as a share of its own width.
	overhang: number;
	raised: boolean;
}>();

// Room for the streak label underneath.
const raisedBy = 14;

const percent = (value: number, side: 'width' | 'height') => (value / props.layout.stage[side]) * 100;
const left = computed(() => percent(props.point.x, 'width'));
const lift = computed(() => (props.raised ? raisedBy : 0));
const pole = computed(() => {
	const top = props.layout.flag.lineTop - lift.value;
	return { left: `${left.value}%`, top: `${percent(top, 'height')}%`, height: `${percent(Math.max(0, props.point.y - top), 'height')}%` };
});
const edge = '6px';
// Keeps the label inside the chart, and always over its pole.
const label = computed(() => ({
	left: `${left.value}%`,
	top: `${percent(props.layout.flag.top - lift.value, 'height')}%`,
	translate: `max(${edge} - ${left.value}cqw, min(${-props.overhang * 100}%, ${100 - left.value}cqw - 100% - ${edge}))`,
}));

const glide = 'absolute duration-160 ease-out motion-reduce:transition-none';
</script>

<template>
	<div class="pointer-events-none absolute inset-0" aria-hidden="true">
		<span :class="[glide, '-ml-px w-px bg-ink-strong transition-[left,top,height]']" :style="pole">
			<span class="absolute -bottom-1 -left-[3px] size-1.75 rounded-full bg-ink-strong"></span>
		</span>
		<p :class="[glide, 'flex items-center rounded-full bg-inverse py-1 text-12 whitespace-nowrap text-on-inverse transition-[left,top,translate]']" :style="label"><slot /></p>
	</div>
</template>
