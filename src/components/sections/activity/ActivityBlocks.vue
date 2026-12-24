<script setup lang="ts">
import { computed } from 'vue';
import type { ActivityDay } from '@/lib/activity/activity';
import { anchor, blockFoot, blockLevels, drawOrder, ground, type SkylineView } from '@/lib/activity/skyline';

const props = defineProps<{ days: ActivityDay[]; view: SkylineView; id: string }>();

// The rise runs through the weeks like a wave, and through each week from back to front.
const waveMs = 380;
const rowMs = 16;

const blocks = computed(() => {
	const weeks = props.days.length / 7;
	return drawOrder(props.days)
		.filter(({ level }) => level)
		.map((day) => ({ ...anchor(props.view, day), level: day.level, wave: Math.round(((day.week - props.view.firstWeek) / weeks) * waveMs + day.weekday * rowMs) }));
});
</script>

<template>
	<defs>
		<g v-for="{ level, top, front, side } in blockLevels" :id="`${id}-${level}`" :key="level">
			<path v-for="face in [side, front, top]" :key="face.d" :d="face.d" :style="{ fill: face.fill }" />
		</g>
	</defs>
	<path :d="ground.path(view, days)" :style="{ fill: ground.fill }" />
	<use v-for="({ x, y, level, wave }, index) in blocks" :key="index" class="block" :href="`#${id}-${level}`" :x="x" :y="y" :style="{ '--wave': `${wave}ms`, transformOrigin: `0 ${y + blockFoot}px` }" />
</template>

<style scoped>
.block {
	transition: transform 460ms cubic-bezier(0.25, 1.25, 0.5, 1) var(--wave);
}

.sunk .block {
	transform: scaleY(0);
	transition: transform 140ms ease-in calc(var(--wave) / 5);
}

[data-reveal-state='pending'] .block {
	transform: scaleY(0);
	transition: none;
}

@media (prefers-reduced-motion: reduce) {
	.block {
		transition: none;
	}
}
</style>
