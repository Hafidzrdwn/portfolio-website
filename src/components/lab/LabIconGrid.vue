<script setup lang="ts">
// Icons glide to their new place when a filter changes. While the reader types they stay still, so the list keeps up.
defineProps<{ still: boolean }>();
</script>

<template>
	<TransitionGroup
		tag="ul"
		:move-class="still ? '' : 'motion-safe:transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]'"
		:enter-active-class="still ? '' : 'transition-opacity duration-200 ease-out'"
		enter-from-class="opacity-0"
		leave-active-class="hidden"
	>
		<slot />
	</TransitionGroup>
</template>
