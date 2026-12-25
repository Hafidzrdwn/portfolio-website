<script setup lang="ts">
import { computed, ref } from 'vue';
import { giveHeart, takeHeart, type Likeable } from '@/lib/ui/hearts';

const props = defineProps<{ item: Likeable; hearts?: number; receipt?: string; label: string }>();

const hearted = ref(props.receipt !== undefined);
const touched = ref(false);
const count = computed(() => props.hearts !== undefined && props.hearts - (props.receipt ? 1 : 0) + (hearted.value ? 1 : 0));

// One request at a time. Taps in between only decide what the last one asks for.
let saved = hearted.value;
let saving = false;
async function toggle() {
	touched.value = true;
	hearted.value = !hearted.value;
	if (saving) return;
	saving = true;
	while (hearted.value !== saved) {
		const arrived = await (saved ? takeHeart : giveHeart)(props.item);
		if (arrived) saved = !saved;
		else hearted.value = saved;
	}
	saving = false;
}
</script>

<template>
	<button
		type="button"
		:aria-pressed="hearted"
		:aria-label="label"
		:class="['flex items-center gap-1.5 rounded-lg font-medium tabular-nums transition-[background-color,color,scale] duration-150 ease-out motion-safe:active:scale-90', hearted ? 'text-ink-strong' : 'text-muted hover:text-ink-strong']"
		@click="toggle"
	>
		<svg :class="['size-4 transition-[fill,color] duration-200 ease-out', hearted && 'fill-current text-success', touched && hearted && 'beat']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5 4 12.6a5 5 0 0 1 7.1-7.1l.9.9.9-.9a5 5 0 0 1 7.1 7.1z" /></svg>
		<span class="min-w-2">{{ count === false ? '' : count }}</span>
	</button>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
	.beat {
		animation: beat 320ms ease-out;
	}
}

@keyframes beat {
	40% {
		scale: 1.35;
	}
}
</style>
