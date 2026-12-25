<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue';
import { imageUrl, type StoredImage } from '@/lib/images/limits';

defineProps<{ images: StoredImage[]; label: string; close: string; missing: string }>();

const dialog = ref<HTMLDialogElement>();
const opened = ref<StoredImage>();
const smallWidth = 480;
const broken = reactive(new Set<string>());

async function open(image: StoredImage) {
	opened.value = image;
	await nextTick();
	dialog.value!.showModal();
}
</script>

<template>
	<ul class="grid grid-cols-3 gap-2">
		<li v-for="(image, index) in images" :key="image.id">
			<p v-if="broken.has(image.id)" class="grid aspect-square place-items-center rounded-lg bg-bg-muted p-2 text-center text-12 leading-normal text-balance text-muted">{{ missing }}</p>
			<button v-else type="button" :aria-label="`${label} ${index + 1}`" class="block w-full cursor-zoom-in overflow-hidden rounded-lg bg-bg-muted transition-[scale] duration-150 ease-out motion-safe:active:scale-96" @click="open(image)">
				<img :src="imageUrl(image, true)" :width="smallWidth" :height="Math.round((smallWidth * image.height) / image.width)" alt="" loading="lazy" decoding="async" class="aspect-square w-full object-cover" @error="broken.add(image.id)" />
			</button>
		</li>
	</ul>
	<dialog v-if="opened" ref="dialog" :aria-label="label" class="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-scrim" @close="opened = undefined" @click="dialog!.close()">
		<img :src="imageUrl(opened)" :width="opened.width" :height="opened.height" :alt="label" class="h-auto max-h-[calc(100dvh-7rem)] w-auto max-w-[calc(100vw-2rem)] rounded-xl bg-bg-muted" />
		<button type="button" autofocus class="mx-auto mt-3 block min-h-11 rounded-lg bg-surface-raised px-5 text-14 font-medium text-ink rim rim-border-strong">{{ close }}</button>
	</dialog>
</template>
