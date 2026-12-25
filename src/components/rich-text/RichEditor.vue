<script setup lang="ts">
import type { EditorView } from 'prosemirror-view';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ImagePicker from '@/components/images/ImagePicker.vue';
import type { EditorCopy } from '@/data/editor';
import type { StoredImage } from '@/lib/images/limits';
import { blocksKey, plainText, type Block } from '@/lib/rich-text/blocks';
import { activeTools, tools, type Active, type Tool } from '@/lib/rich-text/commands';
import { createEditor, stateOf, textFormat } from '@/lib/rich-text/editor';
import RichToolbar from './RichToolbar.vue';

// The rest of the attributes, such as aria-invalid, belong to the text field.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ label: string; placeholder: string; maxImages: number; copy: EditorCopy }>();
const blocks = defineModel<Block[]>('blocks', { required: true });
const images = defineModel<StoredImage[]>('images', { required: true });

const place = ref<HTMLElement>();
const picker = ref<InstanceType<typeof ImagePicker>>();
const active = ref<Active>({ bold: false, italic: false, bullets: false, numbers: false });
const isEmpty = computed(() => !plainText(blocks.value) && !active.value.bullets && !active.value.numbers);

let view: EditorView;
defineExpose({ focus: () => view.focus() });
onMounted(() => {
	const attributes = { role: 'textbox', 'aria-multiline': 'true', 'aria-label': props.label, class: 'rich-text min-h-32 px-3.5 py-3 text-16 leading-[1.6] text-ink outline-none' };
	view = createEditor(place.value!, textFormat, blocks.value, { attributes }, ({ state }, isEdited) => {
		active.value = activeTools(state);
		if (isEdited) blocks.value = textFormat.blocksOf(state.doc);
	});
});
onBeforeUnmount(() => view.destroy());
// The text changed elsewhere, for example in another tab or by the dice.
watch(blocks, (changed) => {
	if (blocksKey(changed) === blocksKey(textFormat.blocksOf(view.state.doc))) return;
	view.updateState(stateOf(textFormat, changed));
	active.value = activeTools(view.state);
});

const buttons = ['bold', 'italic', 'bullets', 'numbers', 'image'] as const;
function use(tool: Tool | 'image') {
	if (tool === 'image') return picker.value!.choose();
	tools[tool](view.state, view.dispatch);
	view.focus();
}
</script>

<template>
	<div>
		<RichToolbar :tools="buttons" :copy="copy.tools" :label="copy.toolbar" :active="active" :disabled="images.length >= maxImages ? ['image'] : []" @use="use" />
		<div class="relative">
			<p v-if="isEmpty" class="pointer-events-none absolute top-3 left-3.5 text-16 leading-[1.6] text-muted" aria-hidden="true">{{ placeholder }}</p>
			<div ref="place" v-bind="$attrs"></div>
		</div>
		<ImagePicker ref="picker" v-model="images" :copy="copy" />
	</div>
</template>
