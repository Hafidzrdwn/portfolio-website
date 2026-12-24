<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ ideas: string[]; label: string }>();
const emit = defineEmits<{ roll: [idea: string] }>();

const turns = ref(0);
let last = -1;

function roll() {
	// Steps past the last idea by at least one, so the same one never comes twice in a row.
	last = (last + 1 + Math.floor(Math.random() * (props.ideas.length - 1))) % props.ideas.length;
	turns.value++;
	emit('roll', props.ideas[last]);
}
</script>

<template>
	<button type="button" class="tap-area flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-13 font-medium text-paper-ink/75 transition-colors duration-150 ease-out hover:text-paper-ink focus-visible:outline-paper-ink!" @click="roll">
		<svg class="size-4 transition-[rotate] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none" :style="{ rotate: `${turns * 180}deg` }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<rect x="3" y="3" width="18" height="18" rx="4" />
			<path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="2.5" />
		</svg>
		{{ label }}
	</button>
</template>
