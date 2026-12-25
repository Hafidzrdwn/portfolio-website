<script setup lang="ts">
import { ref } from 'vue';
import type { EditorCopy } from '@/data/editor';
import { previewUrl, type StoredImage } from '@/lib/images/limits';
import ImageChooser from './ImageChooser.vue';

defineProps<{ copy: EditorCopy }>();
const images = defineModel<StoredImage[]>({ required: true });

const chooser = ref<InstanceType<typeof ImageChooser>>();
defineExpose({ choose: () => chooser.value!.choose() });
const remove = (id: string) => (images.value = images.value.filter((image) => image.id !== id));
</script>

<template>
	<ul v-if="images.length" class="flex flex-wrap gap-2 px-3.5 pb-3.5">
		<li v-for="(image, index) in images" :key="image.id" class="relative">
			<img :src="previewUrl(image)" :alt="`${copy.image} ${index + 1}`" width="96" height="96" class="size-24 rounded-lg bg-bg-muted object-cover" />
			<button type="button" :aria-label="`${copy.remove} ${index + 1}`" class="tap-area absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-inverse text-on-inverse" @click="remove(image.id)">
				<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</li>
	</ul>
	<ImageChooser ref="chooser" :copy="copy" @picked="images = [...images, $event]" />
</template>
