<script setup lang="ts">
import { buttonBase, buttonScale, buttonTone, type ButtonSize, type ButtonVariant } from '../../lib/button';
import LabIcon from './LabIcon.vue';

defineProps<{ href: string; variant: ButtonVariant; size: ButtonSize; icon?: string; leadingIcon?: string }>();
</script>

<template>
	<a :href="href" target="_blank" rel="noopener" :class="[buttonBase, buttonScale[size].box, buttonTone[variant], 'transition-[scale] duration-150 ease-out motion-safe:active:scale-96']">
		<LabIcon v-if="leadingIcon" :name="leadingIcon" :class="buttonScale[size].icon" />
		<slot />
		<LabIcon v-if="icon" :name="icon" :class="buttonScale[size].icon" />
	</a>
</template>
