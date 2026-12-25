<script setup lang="ts">
import type { EditorView } from 'prosemirror-view';
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import ImagePicker from '@/components/images/ImagePicker.vue';
import type { EditorCopy } from '@/data/inbox';
import type { StoredImage } from '@/lib/images/limits';
import type { Ticket } from '@/lib/images/upload';
import { blocksKey, plainText, type Block } from '@/lib/rich-text/blocks';
import { activeTools, addressAt, removeLink, setLink, tools, type Active, type Tool } from '@/lib/rich-text/commands';
import { createEditor, stateOf } from '@/lib/rich-text/editor';
import { blocksOfDoc } from '@/lib/rich-text/schema';
import RichLink from './RichLink.vue';
import RichToolbar from './RichToolbar.vue';

const props = defineProps<{ label: string; placeholder: string; max: number; maxImages: number; copy: EditorCopy; requestTicket: () => Promise<Ticket> }>();
const blocks = defineModel<Block[]>('blocks', { required: true });
const images = defineModel<StoredImage[]>('images', { required: true });
const sending = defineModel<boolean>('sending', { required: true });

const place = ref<HTMLElement>();
const picker = ref<InstanceType<typeof ImagePicker>>();
const active = ref<Active>({ bold: false, italic: false, link: false, bullets: false, numbers: false });
const linking = ref<string>();
const length = computed(() => plainText(blocks.value).length);
const labelId = useId();

let view: EditorView;
onMounted(() => {
	const attributes = { role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelId, class: 'rich-text min-h-32 px-3.5 py-3 text-16 leading-[1.6] text-ink outline-none' };
	view = createEditor(place.value!, blocks.value, attributes, ({ state }, now, isEdited) => {
		active.value = now;
		if (isEdited) blocks.value = blocksOfDoc(state.doc);
	});
});
onBeforeUnmount(() => view.destroy());
// A reply that changed elsewhere, for example in another tab.
watch(blocks, (changed) => {
	if (blocksKey(changed) === blocksKey(blocksOfDoc(view.state.doc))) return;
	view.updateState(stateOf(changed));
	active.value = activeTools(view.state);
});

function use(tool: Tool | 'image') {
	if (tool === 'image') return picker.value!.choose();
	if (tool === 'link') return void (linking.value = linking.value === undefined ? addressAt(view.state) : undefined);
	tools[tool](view.state, view.dispatch);
	view.focus();
}
function changeLink(command: ReturnType<typeof setLink>) {
	command(view.state, view.dispatch);
	linking.value = undefined;
	view.focus();
}
</script>

<template>
	<div class="flex flex-col gap-2">
		<p class="flex justify-between gap-3 text-13 font-medium text-muted">
			<span :id="labelId">{{ label }}</span>
			<span :class="['font-mono text-12 font-normal tabular-nums', length > max && 'font-semibold! text-ink-strong']">{{ length }}/{{ max }}</span>
		</p>
		<div class="rounded-xl bg-bg rim rim-border-strong focus-within:rim-ink-strong">
			<RichToolbar :copy="copy.tools" :label="copy.toolbar" :active="active" :image-disabled="!!picker?.isFull" @use="use" />
			<RichLink v-if="linking !== undefined" :copy="copy.link" :address="linking" @set="changeLink(setLink($event))" @remove="changeLink(removeLink)" @close="linking = undefined" />
			<div class="relative">
				<p v-if="!length && !active.bullets && !active.numbers" class="pointer-events-none absolute top-3 left-3.5 text-16 leading-[1.6] text-muted" aria-hidden="true">{{ placeholder }}</p>
				<div ref="place"></div>
			</div>
			<ImagePicker ref="picker" v-model="images" v-model:busy="sending" :copy="copy" :max="maxImages" :request-ticket="requestTicket" />
		</div>
		<p v-if="length > max" role="status" class="text-13 text-ink">{{ copy.tooLong }}</p>
	</div>
</template>
