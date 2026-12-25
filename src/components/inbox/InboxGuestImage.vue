<script setup lang="ts">
import { ref } from 'vue';
import ImageStrip from '@/components/images/ImageStrip.vue';
import type { InboxCopy } from '@/data/inbox';
import type { StoredImage } from '@/lib/images/limits';

defineProps<{ image: StoredImage; copy: InboxCopy['guestImage']; missing: string }>();
const isOpen = ref(false);
</script>

<template>
	<div class="flex flex-col gap-2">
		<div class="relative">
			<div :inert="!isOpen" :class="!isOpen && '[&_img]:blur-xl'"><ImageStrip :images="[image]" :label="copy.label" :close="copy.close" :missing="missing" /></div>
			<button v-if="!isOpen" type="button" :aria-label="copy.open" class="group absolute inset-y-0 left-0 grid w-1/3 cursor-pointer place-items-center rounded-lg" @click="isOpen = true">
				<span class="rounded-full bg-inverse px-3 py-1.5 text-12 font-semibold text-on-inverse transition-[scale] duration-150 ease-out motion-safe:group-active:scale-95">{{ copy.reveal }}</span>
			</button>
		</div>
		<p class="text-13 leading-normal text-pretty text-muted">{{ copy.note }}</p>
	</div>
</template>
