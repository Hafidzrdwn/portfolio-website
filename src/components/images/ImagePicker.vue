<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import type { EditorCopy } from '@/data/editor';
import { imageUrl, type StoredImage } from '@/lib/images/limits';
import { uploadImage, type Ticket, type UploadProblem } from '@/lib/images/upload';
import ImageCrop from './ImageCrop.vue';

const props = defineProps<{ copy: EditorCopy; max: number; requestTicket: () => Promise<Ticket> }>();
const images = defineModel<StoredImage[]>({ required: true });
const busy = defineModel<boolean>('busy', { required: true });

const input = ref<HTMLInputElement>();
const picture = shallowRef<ImageBitmap>();
const problem = ref<UploadProblem>();
const isFull = computed(() => images.value.length >= props.max || busy.value);
defineExpose({ choose: () => input.value!.click(), isFull });

async function open() {
	const file = input.value!.files?.[0];
	// The same file can be chosen again after a cancel.
	input.value!.value = '';
	problem.value = undefined;
	if (file) picture.value = await createImageBitmap(file).catch(() => void (problem.value = 'unreadable'));
}

async function send(file: Blob | undefined) {
	picture.value = undefined;
	if (!file) return void (problem.value = 'unreadable');
	busy.value = true;
	const answer = await uploadImage(file, props.requestTicket);
	busy.value = false;
	if (typeof answer === 'string') problem.value = answer;
	else images.value = [...images.value, answer];
}
const remove = (id: string) => (images.value = images.value.filter((image) => image.id !== id));
</script>

<template>
	<input ref="input" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" :aria-label="copy.tools.image" @change="open" />
	<ul v-if="images.length || busy" class="flex flex-wrap gap-2 px-3.5 pb-3.5">
		<li v-for="(image, index) in images" :key="image.id" class="relative">
			<img :src="image.preview ?? imageUrl(image, true)" :alt="`${copy.image} ${index + 1}`" width="96" height="96" class="size-24 rounded-lg bg-bg-muted object-cover" />
			<button type="button" :aria-label="`${copy.remove} ${index + 1}`" class="tap-area absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-inverse text-on-inverse" @click="remove(image.id)">
				<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</li>
		<li v-if="busy" role="status" class="grid size-24 place-items-center rounded-lg bg-bg-muted text-12 text-muted motion-safe:animate-pulse">{{ copy.sending }}</li>
	</ul>
	<p v-if="problem" role="alert" class="px-3.5 pb-3.5 text-13 leading-normal text-ink">{{ copy.problems[problem] }}</p>
	<!-- Outside the form it may stand in, whose colors and Enter key are not its own. -->
	<Teleport v-if="picture" to="body"><ImageCrop :picture="picture" :copy="copy.crop" @close="picture = undefined" @done="send" /></Teleport>
</template>
