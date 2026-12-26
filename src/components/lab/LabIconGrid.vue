<script setup lang="ts">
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
