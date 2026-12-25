<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue';
import type RichEditorType from '@/components/rich-text/RichEditor.vue';
import type { EditorCopy } from '@/data/editor';
import type { StoredImage } from '@/lib/images/limits';
import { maxImages, maxLength, requestGuestImage, type MessagesCopy } from '@/lib/messages/messages';
import { blocksOf, plainText, type Block } from '@/lib/rich-text/blocks';
import MessagesDice from './MessagesDice.vue';

const props = defineProps<{ copy: MessagesCopy['form']; editorCopy: EditorCopy; placeholder: string; error?: string }>();
const blocks = defineModel<Block[]>('blocks', { required: true });
const images = defineModel<StoredImage[]>('images', { required: true });
const sending = defineModel<boolean>('sending', { required: true });

const text = computed(() => plainText(blocks.value));
const canRoll = computed(() => !text.value || props.copy.ideas.includes(text.value));

// Plain writing works from the start, and keeps working when the editor cannot be loaded.
const editor = shallowRef<typeof RichEditorType>();
const typed = ref(text.value);
function type(event: Event) {
	typed.value = (event.target as HTMLTextAreaElement).value;
	blocks.value = blocksOf(typed.value);
}
watch(text, () => text.value !== plainText(blocksOf(typed.value)) && (typed.value = text.value));

const field = ref<{ focus(options?: FocusOptions): void }>();
defineExpose({ focus: () => field.value?.focus({ preventScroll: true }) });
onMounted(async () => {
	const loaded = await import('@/components/rich-text/RichEditor.vue').catch(() => undefined);
	const isWriting = document.activeElement === field.value;
	editor.value = loaded?.default;
	await nextTick();
	if (isWriting) field.value?.focus();
});
</script>

<template>
	<div class="on-paper rounded-panel bg-paper p-1 **:focus-visible:outline-paper-ink!">
		<component
			:is="editor"
			v-if="editor"
			ref="field"
			v-model:blocks="blocks"
			v-model:images="images"
			v-model:sending="sending"
			:label="copy.bodyLabel"
			:placeholder="placeholder"
			:max-images="maxImages"
			:copy="editorCopy"
			:request-ticket="requestGuestImage"
			:aria-invalid="!!error"
			:aria-describedby="error"
		/>
		<!-- As tall as the editor and its buttons, which take its place. -->
		<textarea
			v-else
			ref="field"
			:value="typed"
			name="body"
			:maxlength="maxLength"
			:placeholder="placeholder"
			:aria-label="copy.bodyLabel"
			:aria-invalid="!!error"
			:aria-describedby="error"
			class="block h-45.25 w-full resize-none bg-transparent px-3.5 py-3 text-16 leading-[1.6] text-ink outline-none placeholder:text-muted"
			@input="type"
		></textarea>
		<div class="flex h-10 items-center justify-between pr-3.5 pl-1.5">
			<MessagesDice v-if="canRoll" :ideas="copy.ideas" :label="copy.dice" @roll="blocks = blocksOf($event)" />
			<span :class="['ml-auto font-mono text-12 tabular-nums', text.length > maxLength ? 'font-semibold text-ink' : 'text-muted']">{{ text.length }}/{{ maxLength }}</span>
		</div>
	</div>
</template>
