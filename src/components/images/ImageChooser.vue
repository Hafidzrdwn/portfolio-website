<script setup lang="ts">
import { ref, shallowRef } from 'vue';
import type { EditorCopy } from '@/data/editor';
import type { StoredImage } from '@/lib/images/limits';
import { pickImage } from '@/lib/images/upload';
import ImageCrop from './ImageCrop.vue';

defineProps<{ copy: EditorCopy }>();
const emit = defineEmits<{ picked: [image: StoredImage] }>();

const input = ref<HTMLInputElement>();
const picture = shallowRef<ImageBitmap>();
const unreadable = ref(false);
defineExpose({ choose: () => input.value!.click() });

async function open() {
	const file = input.value!.files?.[0];
	// The same file can be chosen again after a cancel.
	input.value!.value = '';
	unreadable.value = false;
	if (file) picture.value = await createImageBitmap(file).catch(() => void (unreadable.value = true));
}

async function finish(file: Blob | undefined) {
	picture.value = undefined;
	if (file) emit('picked', await pickImage(file));
	else unreadable.value = true;
}
</script>

<template>
	<input ref="input" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" :aria-label="copy.tools.image" @change="open" />
	<p v-if="unreadable" role="alert" class="px-3.5 pb-3.5 text-13 leading-normal text-ink">{{ copy.problems.unreadable }}</p>
	<!-- Outside the form it may stand in, whose colors and Enter key are not its own. -->
	<Teleport v-if="picture" to="body"><ImageCrop :picture="picture" :copy="copy.crop" @close="picture = undefined" @done="finish" /></Teleport>
</template>
