<script setup lang="ts">
import { ref } from 'vue';
import ImageChooser from '@/components/images/ImageChooser.vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { previewUrl, type StoredImage } from '@/lib/images/limits';
import { limits } from '@/lib/resources/owner-resources';

defineProps<{ copy: AdminCopy['editor']; images: StoredImage[]; ids: string[] }>();
defineEmits<{ picked: [image: StoredImage]; use: [id: string]; close: [] }>();
const chooser = ref<InstanceType<typeof ImageChooser>>();
</script>

<template>
	<div role="group" :aria-label="copy.images.label" class="flex flex-col gap-2.5 border-b border-border p-2.5" @keydown.esc.prevent="$emit('close')">
		<ul v-if="images.length" class="flex flex-wrap gap-2">
			<li v-for="(image, index) in images" :key="ids[index]">
				<button type="button" class="block rounded-lg transition-[scale] duration-150 ease-out motion-safe:active:scale-96" @click="$emit('use', ids[index])">
					<img :src="previewUrl(image)" :alt="copy.images.use.replace('{number}', String(index + 1))" width="64" height="64" class="size-16 rounded-lg bg-bg-muted object-cover" />
				</button>
			</li>
		</ul>
		<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
			<ActionButton :disabled="ids.length >= limits.images" @click="chooser!.choose()">{{ copy.images.upload }}</ActionButton>
			<p class="text-13 text-muted">{{ copy.images.hint.replace('{max}', String(limits.images)) }}</p>
		</div>
		<ImageChooser ref="chooser" :copy="copy" @picked="$emit('picked', $event)" />
	</div>
</template>
