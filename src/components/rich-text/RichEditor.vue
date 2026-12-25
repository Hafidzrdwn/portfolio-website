<script setup lang="ts">
import type { EditorView } from 'prosemirror-view';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ImagePicker from '@/components/images/ImagePicker.vue';
import type { EditorCopy } from '@/data/editor';
import type { StoredImage } from '@/lib/images/limits';
import type { Ticket } from '@/lib/images/upload';
import { blocksKey, plainText, type Block } from '@/lib/rich-text/blocks';
import { activeTools, tools, type Active, type Tool } from '@/lib/rich-text/commands';
import { createEditor, stateOf } from '@/lib/rich-text/editor';
import { blocksOfDoc } from '@/lib/rich-text/schema';
import RichToolbar from './RichToolbar.vue';

// The rest of the attributes, such as aria-invalid, belong to the text field.
defineOptions({ inheritAttrs: false });
const props = defineProps<{ label: string; placeholder: string; maxImages: number; copy: EditorCopy; requestTicket: () => Promise<Ticket> }>();
const blocks = defineModel<Block[]>('blocks', { required: true });
const images = defineModel<StoredImage[]>('images', { required: true });
const sending = defineModel<boolean>('sending', { required: true });

const place = ref<HTMLElement>();
const picker = ref<InstanceType<typeof ImagePicker>>();
const active = ref<Active>({ bold: false, italic: false, bullets: false, numbers: false });
const isEmpty = computed(() => !plainText(blocks.value) && !active.value.bullets && !active.value.numbers);

let view: EditorView;
defineExpose({ focus: () => view.focus() });
onMounted(() => {
	const attributes = { role: 'textbox', 'aria-multiline': 'true', 'aria-label': props.label, class: 'rich-text min-h-32 px-3.5 py-3 text-16 leading-[1.6] text-ink outline-none' };
	view = createEditor(place.value!, blocks.value, attributes, ({ state }, now, isEdited) => {
		active.value = now;
		if (isEdited) blocks.value = blocksOfDoc(state.doc);
	});
});
onBeforeUnmount(() => view.destroy());
// The text changed elsewhere, for example in another tab or by the dice.
watch(blocks, (changed) => {
	if (blocksKey(changed) === blocksKey(blocksOfDoc(view.state.doc))) return;
	view.updateState(stateOf(changed));
	active.value = activeTools(view.state);
});

function use(tool: Tool | 'image') {
	if (tool === 'image') return picker.value!.choose();
	tools[tool](view.state, view.dispatch);
	view.focus();
}
</script>

<template>
	<div>
		<RichToolbar :copy="copy.tools" :label="copy.toolbar" :active="active" :image-disabled="!!picker?.isFull" @use="use" />
		<div class="relative">
			<p v-if="isEmpty" class="pointer-events-none absolute top-3 left-3.5 text-16 leading-[1.6] text-muted" aria-hidden="true">{{ placeholder }}</p>
			<div ref="place" v-bind="$attrs"></div>
		</div>
		<ImagePicker ref="picker" v-model="images" v-model:busy="sending" :copy="copy" :max="maxImages" :request-ticket="requestTicket" />
	</div>
</template>
